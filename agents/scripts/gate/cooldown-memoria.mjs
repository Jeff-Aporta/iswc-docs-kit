// cooldown-memoria.mjs — memoria JSON del cooldown de pruebas y de pasos del gate.
//
// Regla: un verde reciente no se repite. Un archivo/prueba que paso en verde queda en
// cooldown `duracion × 1440` (1 min -> 24 h); un rojo guarda `until: -1` y vuelve a correr
// siempre. La memoria vive en `.tmp/test-cooldown.json` (o `TEST_COOLDOWN_DB`).
//
// Cada `record()` relee el archivo y fusiona SOLO su entrada: varios procesos pueden grabar
// sin pisarse. La escritura es atomica (temporal + rename).
//
// REGLA DURA: no hay opcion para desactivar el cooldown; `cooldown-regla.mjs` rechaza
// `--sin-cooldown`, `TEST_COOLDOWN=0` y `COOLDOWN_SUELTA`.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { exigirCooldownIntacto } from './cooldown-regla.mjs';

/** Factor estandar: 1440 min (24 h) de cooldown por cada minuto de ejecucion. */
export const FACTOR_COOLDOWN = 1440;

/** `95000` -> `"1m 35s"`. */
export function formatMs(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${r}s`;
  return `${r}s`;
}

/** Id estable de un test/archivo: ruta con `/` + nombre. */
export function testId(archivo, nombre) {
  return `${String(archivo).replace(/\\/g, '/')}::${nombre}`;
}

/** Espera corta sin bloquear (reintentos de rename en Windows). */
function pausaSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** Escritura atomica: temporal + rename (reintenta si el antivirus/otro proceso lo tiene abierto). */
function escribirAtomico(ruta, texto) {
  mkdirSync(dirname(ruta), { recursive: true });
  const tmp = `${ruta}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, texto, 'utf8');
  for (let i = 0; i < 25; i++) {
    try {
      renameSync(tmp, ruta);
      return;
    } catch {
      pausaSync(40);
    }
  }
  throw new Error(`cooldown: no pude escribir ${ruta}`);
}

/**
 * `createTestCooldown({ dbPath, factor?, now? })` -> `{ check, record, entries }`.
 * `check(id)` decide si se salta; `record(id, durationMs, ok)` graba el resultado.
 */
export function createTestCooldown(opciones) {
  const factor = opciones.factor ?? FACTOR_COOLDOWN;
  const now = opciones.now ?? Date.now;
  const leer = () => {
    try {
      if (!existsSync(opciones.dbPath)) return {};
      const v = JSON.parse(readFileSync(opciones.dbPath, 'utf8'));
      return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    } catch {
      return {};
    }
  };
  const check = (id) => {
    const e = leer()[id];
    const t = now();
    return e && e.until > t ? { skip: true, until: e.until, remainingMs: e.until - t } : { skip: false };
  };
  const record = (id, durationMs, ok) => {
    const t = now();
    const ms = Math.max(0, Math.round(durationMs * factor));
    const fresco = leer();
    fresco[id] = ok
      ? { durationMs, okAt: t, until: t + ms, cooldownMin: Math.round(ms / 600) / 100 }
      : { durationMs, okAt: null, until: -1, failAt: t };
    escribirAtomico(opciones.dbPath, `${JSON.stringify(fresco, null, 2)}\n`);
  };
  const entries = () => leer();
  return { check, record, entries };
}

/** Cooldown estandar del repo: memoria JSON en `.tmp/test-cooldown.json` (o `TEST_COOLDOWN_DB`). */
export function testCooldownFromEnv(opciones = {}) {
  exigirCooldownIntacto();
  const dbPath = process.env.TEST_COOLDOWN_DB ?? join(process.cwd(), '.tmp', 'test-cooldown.json');
  return createTestCooldown({ ...opciones, dbPath });
}
