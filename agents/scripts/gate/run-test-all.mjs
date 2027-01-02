// run-test-all.mjs — bateria completa de iswc-docs-kit (`deno task test:all`).
//
// Pasos, todos con el cooldown del repo (x1440):
//   1. format      - reglas de formato del autor (`node --test agents/herramientas/format.test.mjs`).
//   2. pin         - guardian de pines: un solo SHA de 40 hex, sin refs mutables (`deno task pin`).
//   3. build       - `deno task build`. Cooldown por tiempo Y huella de sus entradas.
//   4. check       - typecheck (`deno task check`). Cooldown por tiempo Y huella.
//   5. test:health - `agents/tests/` sin e2e; cooldown por archivo (runner `test-health.mjs`).
//   6. test:e2e    - `agents/tests/e2e` de a uno; cooldown por archivo (runner `test-e2e.mjs`).
//
// Por defecto corre TODO y sale con el peor exit (todos los rojos de una vez); `--halt` corta
// en el primer rojo. `--solo=<paso>[,<paso>]` corre un subconjunto con la misma puerta.
//
// REGLA DURA: el cooldown no se salta jamas: `cooldown-puerta.mjs` (importada la primera)
// rechaza `--sin-cooldown`, `TEST_COOLDOWN=0` y `COOLDOWN_SUELTA` con salida 2 antes de correr nada.
import './cooldown-puerta.mjs';
import process from 'node:process';
import { crearGate } from './gate-cooldown.mjs';

const RAIZ = process.cwd();
const halt = process.argv.includes('--halt');
const solo = new Set((process.argv.find((a) => a.startsWith('--solo=')) ?? '').slice(7).split(',').filter(Boolean));
const banner = (s) => console.log(`\n${'='.repeat(72)}\n${s}\n${'='.repeat(72)}`);
const paso = crearGate({ raiz: RAIZ, log: (m) => console.log(`[test:all] ${m}`), err: (m) => console.error(`[test:all] ${m}`) });

const ENTRADAS_BUILD = ['src', 'view', 'deno.json', 'agents/scripts/build.ts', 'agents/scripts/svg-estilos.ts', 'agents/scripts/vendor-iswc-scss.ts', 'agents/scripts/vendor-iswc-tools.mjs'];
const ENTRADAS_CHECK = ['src', 'view', 'docs', 'agents/scripts', 'agents/tests', 'deno.json', 'tsconfig.json', 'tsconfig.tests.json'];
const ENTRADAS_PIN = ['index.html', 'src', 'docs', 'view', 'deno.json'];

const pasos = [
  { id: 'format', label: 'format', cmd: 'node', args: ['--test', 'agents/herramientas/format.test.mjs'], entradas: ['agents/herramientas'] },
  { id: 'pin', label: 'pin', cmd: 'deno', args: ['task', 'pin'], entradas: ENTRADAS_PIN },
  { id: 'build', label: 'build', cmd: 'deno', args: ['task', 'build'], entradas: ENTRADAS_BUILD },
  { id: 'check', label: 'check', cmd: 'deno', args: ['task', 'check'], entradas: ENTRADAS_CHECK },
  { id: 'test:health', label: 'test:health', cmd: 'deno', args: ['run', '-A', 'agents/scripts/gate/test-health.mjs'], cooldown: false },
  { id: 'test:e2e', label: 'test:e2e', cmd: 'deno', args: ['run', '-A', 'agents/scripts/gate/test-e2e.mjs'], cooldown: false },
];

const elegidos = pasos.filter((p) => !solo.size || solo.has(p.id));
if (solo.size && !elegidos.length) {
  console.error(`[test:all] --solo sin pasos validos: ${[...solo].join(',')} (pasos: ${pasos.map((p) => p.id).join(', ')})`);
  process.exit(2);
}

const resumen = [];
let peor = 0;
for (const p of elegidos) {
  banner(`[test:all] ${p.label}`);
  const t0 = Date.now();
  const code = paso(p);
  resumen.push({ name: p.label, code, ms: Date.now() - t0 });
  if (code !== 0) {
    peor = Math.max(peor, code);
    if (halt) break;
  }
}

banner('[test:all] RESUMEN');
for (const s of resumen) console.log(`  ${s.name.padEnd(14)} ${(s.code === 0 ? 'PASS' : `FAIL(${s.code})`).padEnd(10)} ${s.ms}ms`);
console.log(`\n[test:all] peor exit = ${peor}`);
process.exit(peor);
