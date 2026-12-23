/**
 * prerender-diagramas.test.ts — e2e (Chromium headless) del script transversal prerender-diagramas.
 *
 * QUÉ se prueba (caja negra): una carpeta con una hoja de tres tipos (flowchart, er, mindmap) queda convertida
 * en tres figuras con su json, svg y png; correr dos veces no toca ningún archivo; cambiar un solo json
 * regenera solo ese diagrama; --solo-revisar no escribe nada.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { bloquesVivos, leerAtributos, prerender } from '../../scripts/prerender-diagramas.ts';

const ROOT = join(import.meta.dirname!, '..', '..', '..');
const DIR = mkdtempSync(join(tmpdir(), 'prerender-'));
cpSync(join(ROOT, 'agents/tests/fixtures/prerender'), DIR, { recursive: true });
const ADJ = join(DIR, 'adjuntos/diagramas');
const huellas = (): Record<string, number> => Object.fromEntries(readdirSync(ADJ).map((f) => [f, statSync(join(ADJ, f)).mtimeMs]));

test('bloquesVivos y leerAtributos', () => {
  const md = '```iswc-er diagram-style=paradigm tab="Uno dos"\n{"a":1}\n```\n\n```iswc-figura\n{}\n```\n\n```js\nx\n```';
  const b = bloquesVivos(md);
  assert.equal(b.length, 1);
  assert.deepEqual(leerAtributos(b[0]!.atributos), { 'diagram-style': 'paradigm', tab: 'Uno dos' });
});

test('convierte, es idempotente y regenera solo el json que cambió', { timeout: 600_000 }, async () => {
  try {
    const previo = readFileSync(join(DIR, 'hoja.md'), 'utf8');
    const rev = await prerender(DIR, { soloRevisar: true });
    assert.equal(rev.errores.length, 3, 'tres bloques vivos sin convertir');
    assert.equal(readFileSync(join(DIR, 'hoja.md'), 'utf8'), previo, 'solo-revisar no escribe');

    const r1 = await prerender(DIR);
    assert.deepEqual([r1.convertidos, r1.regenerados, r1.errores], [3, 0, []]);
    assert.equal((await prerender(DIR, { soloRevisar: true })).errores.length, 0, 'ya convertido: nada que revisar');
    const md = readFileSync(join(DIR, 'hoja.md'), 'utf8');
    assert.equal((md.match(/```iswc-figura/g) ?? []).length, 3);
    assert.doesNotMatch(md, /```iswc-(flowchart|er|mindmap)/);
    assert.match(md, /"tab":"Entidades y relaciones"/, 'la etiqueta de pestaña pasa al bloque iswc-figura');
    assert.match(md, /"atributos":"diagram-style=paradigm"/, 'los atributos del bloque se conservan');
    assert.doesNotMatch(md, /"atributos":"[^"]*tab=/, 'tab no viaja como atributo del componente');
    assert.equal(readdirSync(ADJ).length, 9, 'json, svg y png por cada diagrama');
    for (const f of readdirSync(ADJ).filter((x) => x.endsWith('.svg'))) assert.match(readFileSync(join(ADJ, f), 'utf8'), /^<svg data-fuente="[0-9a-f]{64}"/);
    for (const f of readdirSync(ADJ).filter((x) => x.endsWith('.png'))) assert.ok(statSync(join(ADJ, f)).size > 2000, `${f} con contenido`);

    const antes = huellas();
    const r2 = await prerender(DIR);
    assert.deepEqual([r2.convertidos, r2.regenerados, r2.intactos, r2.errores], [0, 0, 3, []]);
    assert.deepEqual(huellas(), antes, 'la segunda corrida no cambia ningún archivo');

    const json = JSON.parse(readFileSync(join(ADJ, 'hoja-02.json'), 'utf8'));
    writeFileSync(join(ADJ, 'hoja-02.json'), JSON.stringify({ ...json, __cambio: true }, null, 2));
    const r3 = await prerender(DIR);
    assert.deepEqual([r3.convertidos, r3.regenerados, r3.intactos], [0, 1, 2]);
    const despues = huellas();
    for (const f of Object.keys(antes)) {
      assert.equal(despues[f] !== antes[f], f.startsWith('hoja-02.'), f);
    }
  } finally {
    rmSync(DIR, { recursive: true, force: true });
  }
});
