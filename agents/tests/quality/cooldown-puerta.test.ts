/**
 * cooldown-puerta.test.ts — WHAT: el cooldown de las pruebas NO se salta por ninguna via.
 *
 * La puerta `agents/scripts/gate/cooldown-puerta.mjs` se aplica al importarse: si alguien intenta
 * saltarse el cooldown, el proceso PARA con un mensaje claro y codigo de salida 2, antes de correr
 * una sola prueba. Las baterias (`run-test-all`, `test-health`, `test-e2e`) la importan PRIMERO.
 *
 *   C-PUERTA-1 `--sin-cooldown` se RECHAZA con salida 2 y mensaje claro, sin correr nada.
 *   C-PUERTA-2 `TEST_COOLDOWN=0` se RECHAZA igual.
 *   C-PUERTA-3 `COOLDOWN_SUELTA` se RECHAZA igual.
 *   C-PUERTA-4 las demas baterias tambien rechazan el atajo; sin intento la puerta deja pasar.
 *   C-PUERTA-5 cada bateria importa la puerta PRIMERO (el atajo no entra por la puerta de al lado).
 *   C-PUERTA-6 cooldown real: un verde reciente se salta y un rojo corre siempre.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createTestCooldown } from '../../scripts/gate/cooldown-memoria.mjs';

const RAIZ = join(import.meta.dirname!, '..', '..', '..');
const GATE = join('agents', 'scripts', 'gate');
const PUERTA = join(GATE, 'cooldown-puerta.mjs');
const RUN_ALL = join(GATE, 'run-test-all.mjs');
const BATERIAS = [RUN_ALL, join(GATE, 'test-health.mjs'), join(GATE, 'test-e2e.mjs'), join(GATE, 'gate-cooldown.mjs')];
/** Las tres vias prohibidas: el mensaje de rechazo las nombra todas. */
const TOKENS = ['--sin-cooldown', 'TEST_COOLDOWN=0', 'COOLDOWN_SUELTA'];
const DENO = process.execPath.toLowerCase().includes('deno') ? process.execPath : 'deno';

type Resultado = { code: number | null; salida: string };

/** Corre una bateria/puerta en un hijo de Deno y devuelve su codigo y su salida. */
function correr(script: string, args: string[] = [], env: Record<string, string> = {}): Resultado {
  const r = spawnSync(DENO, ['run', '-A', script, ...args], {
    cwd: RAIZ,
    env: { ...process.env, ...env },
    encoding: 'utf8',
    timeout: 120_000,
  });
  return { code: r.status, salida: `${r.stdout ?? ''}${r.stderr ?? ''}` };
}

/** Comprueba el rechazo: salida 2, mensaje con las tres vias y ninguna senal de haber corrido nada. */
function exigirRechazo(r: Resultado): void {
  assert.equal(r.code, 2, `la puerta sale con codigo 2; salio ${r.code}: ${r.salida.slice(0, 300)}`);
  assert.ok(r.salida.includes('no se salta'), `el mensaje dice que el cooldown no se salta: ${r.salida.slice(0, 300)}`);
  for (const t of TOKENS) assert.ok(r.salida.includes(t), `el mensaje nombra ${t}`);
  assert.ok(!r.salida.includes('[test:all]') && !r.salida.includes('[test:health]') && !r.salida.includes('[test:e2e]'), 'no se corrio ningun paso ni prueba');
}

test('C-PUERTA-1 --sin-cooldown: la puerta RECHAZA con salida 2 y mensaje claro, sin correr nada', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cooldown-puerta-'));
  try {
    const db = join(dir, 'cd.json');
    const r = correr(RUN_ALL, ['--sin-cooldown'], { TEST_COOLDOWN_DB: db });
    exigirRechazo(r);
    assert.equal(existsSync(db), false, 'no se registro ningun cooldown: no se corrio el gate');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('C-PUERTA-2 TEST_COOLDOWN=0: la puerta RECHAZA con salida 2 y mensaje claro, sin correr nada', () => {
  exigirRechazo(correr(RUN_ALL, [], { TEST_COOLDOWN: '0' }));
});

test('C-PUERTA-3 COOLDOWN_SUELTA: la puerta RECHAZA con salida 2 y mensaje claro', () => {
  exigirRechazo(correr(RUN_ALL, [], { COOLDOWN_SUELTA: '1' }));
});

test('C-PUERTA-4 las demas baterias tambien rechazan el atajo; sin intento la puerta deja pasar', () => {
  for (const b of BATERIAS.filter((x) => x !== RUN_ALL)) exigirRechazo(correr(b, ['--sin-cooldown']));
  const libre = correr(PUERTA);
  assert.equal(libre.code, 0, `sin intento la puerta sale 0; salio ${libre.code}: ${libre.salida.slice(0, 200)}`);
  assert.ok(!libre.salida.includes('no se salta'), 'sin intento no hay mensaje de rechazo');
});

test('C-PUERTA-5 cada bateria importa la puerta PRIMERO (el atajo no entra por la puerta de al lado)', () => {
  for (const b of BATERIAS) {
    const texto = readFileSync(join(RAIZ, b), 'utf8');
    const primero = texto.split('\n').find((l) => l.trimStart().startsWith('import ')) ?? '';
    assert.ok(primero.includes('cooldown-puerta.mjs'), `${b} importa la puerta la primera; primera importacion: ${primero.trim()}`);
  }
});

test('C-PUERTA-6 cooldown real: un verde reciente se salta y un rojo corre siempre', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cooldown-memoria-'));
  try {
    let t = 1_000_000;
    const cd = createTestCooldown({ dbPath: join(dir, 'cd.json'), now: () => t });
    assert.equal(cd.check('x').skip, false, 'sin memoria no se salta');
    cd.record('x', 2000, true);
    t += 1000;
    assert.equal(cd.check('x').skip, true, 'un verde reciente no se repite');
    t += 2_000_000;
    assert.equal(cd.check('x').skip, true, 'sigue en cooldown dentro del plazo');
    t += 1_000_000;
    assert.equal(cd.check('x').skip, false, 'pasado el plazo vuelve a correr');
    cd.record('x', 100, false);
    assert.equal(cd.check('x').skip, false, 'un rojo no entra en cooldown: corre siempre');
    assert.equal(cd.entries()['x'].until, -1, 'el rojo queda auditado con until -1');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
