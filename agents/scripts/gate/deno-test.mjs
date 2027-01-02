// deno-test.mjs — `deno test` con cooldown POR ARCHIVO (unidad = un `.test.ts`).
//
// `deno test` con varios archivos no deja saltar un test suelto, asi que la unidad de cooldown
// es el archivo: un archivo verde se salta `duracion × 1440`; un rojo queda con `until: -1` y
// vuelve a correr siempre. Un rojo a la primera se reintenta de a uno (1 vez por defecto,
// `TEST_REINTENTOS`), como en el runner de los kits hermanos.
//
// Duraciones y fallos salen del reporte JUnit de `deno test`; si un archivo no deja suite en el
// JUnit (no cargo, crash) cuenta como rojo. La memoria es la de `cooldown-memoria.mjs`.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import process from 'node:process';
import { formatMs, testCooldownFromEnv, testId } from './cooldown-memoria.mjs';

/** Tests a la vez por defecto (los mismos que el runner del kit). */
export const TEST_CONCURRENCY = 3;

/** Concurrencia efectiva: `TEST_CONCURRENCY` si es entero >= 1; si no, 3. */
export function testConcurrency(valor = process.env.TEST_CONCURRENCY) {
  const n = Math.floor(Number(valor));
  return Number.isFinite(n) && n >= 1 ? n : TEST_CONCURRENCY;
}

/** `{ "./ruta/x.test.ts": { ms, ok } }` desde un reporte JUnit de Deno. */
export function readDenoJunit(ruta) {
  const out = {};
  if (!existsSync(ruta)) return out;
  const xml = readFileSync(ruta, 'utf8');
  for (const m of xml.matchAll(/<testsuite name="([^"]+)"[\s\S]*?<\/testsuite>/g)) {
    let ms = 0;
    for (const t of m[0].matchAll(/<testcase [^>]*time="([\d.]+)"/g)) ms += Number(t[1]) * 1000;
    out[m[1]] = { ms: Math.round(ms), ok: !/<(failure|error)\b/.test(m[0]) };
  }
  return out;
}

/** `.test.ts` bajo `carpeta` (recursivo, orden alfabetico), sin carpetas excluidas ni ocultas. */
export function listarPruebas(carpeta, excluir = []) {
  const out = [];
  const caminar = (dir) => {
    let entradas;
    try {
      entradas = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entradas.sort((a, b) => a.name.localeCompare(b.name));
    for (const e of entradas) {
      if (e.isDirectory()) {
        if (e.name === 'node_modules' || e.name.startsWith('.') || excluir.includes(e.name)) continue;
        caminar(join(dir, e.name));
      } else if (e.name.endsWith('.test.ts')) {
        out.push(join(dir, e.name));
      }
    }
  };
  caminar(carpeta);
  return out;
}

function lanzar(comando, args, env) {
  return new Promise((resolver) => {
    const hijo = spawn(comando, args, { stdio: 'inherit', env });
    hijo.on('error', (e) => {
      console.error(`[deno-test] no pude lanzar ${comando}: ${e.message}`);
      resolver(127);
    });
    hijo.on('exit', (codigo) => resolver(codigo ?? 1));
  });
}

/**
 * Corre `deno test` sobre `archivos` salvo los que estan en cooldown, con la cola estandar,
 * y registra el resultado de cada archivo. Devuelve 0 si todo quedo en verde (o en cooldown)
 * y, si no, el exit code del ultimo intento.
 */
export async function denoTest(archivos, opciones = {}) {
  const cooldown = opciones.cooldown ?? testCooldownFromEnv();
  const rel = (f) => relative(process.cwd(), f).replace(/\\/g, '/');
  const idDe = (f) => testId(rel(f), '*');
  const envReintentos = process.env.TEST_REINTENTOS;
  const reintentos = Math.max(0, opciones.reintentos ?? (envReintentos ? Number(envReintentos) || 0 : 1));

  let correr = [];
  for (const f of archivos) {
    const c = cooldown.check(idDe(f));
    if (c.skip) console.log(`[cooldown] ~ ${rel(f)} (faltan ${formatMs(c.remainingMs)})`);
    else correr.push(f);
  }
  if (!correr.length) {
    console.log('[cooldown] todo en cooldown: no se repite nada');
    return 0;
  }

  const resultado = new Map();
  let codigo = 0;
  for (let intento = 0; intento <= reintentos && correr.length; intento++) {
    const serial = !!opciones.serial || intento > 0;
    if (intento > 0) console.log(`[deno-test] rojo a la primera (exit ${codigo}), se reintenta de a uno: ${correr.map(rel).join(', ')}`);
    const junit = join(tmpdir(), `deno-test-${process.pid}-${Date.now()}-${intento}.xml`);
    const args = [...(opciones.args ?? []), ...(serial ? [] : ['--parallel']), `--junit-path=${junit}`, ...correr];
    const env = { ...(opciones.env ?? process.env), DENO_JOBS: String(serial ? 1 : testConcurrency()) };
    codigo = await lanzar(opciones.deno ?? 'deno', ['test', ...args], env);
    const suites = readDenoJunit(junit);
    for (const f of correr) resultado.set(f, suites[`./${rel(f)}`] ?? { ms: 0, ok: false });
    correr = correr.filter((f) => !resultado.get(f).ok);
    try {
      rmSync(junit, { force: true });
    } catch { /* sin permiso para borrar el temporal: no importa */ }
  }

  // Solo el verde entra en cooldown; el rojo queda auditado (until -1) y vuelve a correr.
  for (const [f, s] of resultado) cooldown.record(idDe(f), s.ms, s.ok);
  for (const [f, s] of resultado) {
    if (s.ok) console.log(`[cooldown] OK ${rel(f)} (${formatMs(s.ms)}): guardado en cooldown`);
  }
  return correr.length ? (codigo || 1) : 0;
}
