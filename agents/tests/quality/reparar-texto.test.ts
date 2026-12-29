// @contexto agents/runbooks/codificacion-doble.md
import assert from 'node:assert/strict';
import { repair } from '../../scripts/runbooks/reparar-texto.mjs';

const GOOD = 'párrafo del año — ¿qué? «sí»';

/** Una vuelta de cp1252: lo que hace una consola que lee mal el UTF-8 y lo vuelve a guardar. */
function breakOnce(text: string): string {
  return new TextDecoder('windows-1252').decode(new TextEncoder().encode(text));
}

Deno.test('reparar-texto: deshace una y dos vueltas', () => {
  const once = breakOnce(GOOD);
  assert.deepEqual(repair(once), { text: GOOD, pending: [] });
  assert.deepEqual(repair(breakOnce(once)), { text: GOOD, pending: [] });
});

Deno.test('reparar-texto: el texto sano no cambia', () => {
  assert.deepEqual(repair(`${GOOD}\nSÃO PAULO\n`), { text: `${GOOD}\nSÃO PAULO\n`, pending: [] });
});

Deno.test('reparar-texto: una línea que mezcla texto bueno y roto no se toca y se avisa', () => {
  const mixed = `漢字 ${breakOnce('año')}`;
  assert.deepEqual(repair(`${GOOD}\n${mixed}`), { text: `${GOOD}\n${mixed}`, pending: [2] });
});
