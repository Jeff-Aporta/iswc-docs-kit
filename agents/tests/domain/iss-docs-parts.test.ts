/**
 * Piezas JSON ISWC Docs vs `iss-docs-piezas.ts`.
 * Valida las piezas de la fixture hermetica (`agents/tests/fixtures/iss-docs`) o, con `ISS_DOCS_DIR`, las de un
 * host real. Sin piezas la prueba es ROJA: un salto nunca cuenta como verde.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../../..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const { assertIssDocsParts } = await import('../../../dist/cdn/js/dominio/iss-docs-piezas.js');

const ISS = process.env.ISS_DOCS_DIR || join(ROOT, 'agents', 'tests', 'fixtures', 'iss-docs');

test('assertIssDocsParts rechaza kind mezclado', () => {
  const errs = assertIssDocsParts({
    meta: { kind: 'config', version: 2, info: { title: 'x' } },
    paths: { kind: 'config', version: 2, paths: {} },
  });
  assert.ok(errs.some((m) => m.includes('meta.kind')));
  assert.ok(errs.some((m) => m.includes('paths.kind')));
});

test('las piezas ISWC Docs de la fixture cumplen el contrato', () => {
  assert.ok(existsSync(join(ISS, 'docs__meta.json')), `faltan las piezas en ${ISS}`);
  const meta = JSON.parse(readFileSync(join(ISS, 'docs__meta.json'), 'utf8'));
  const paths = JSON.parse(readFileSync(join(ISS, 'docs__paths.json'), 'utf8'));
  const config = JSON.parse(readFileSync(join(ISS, 'docs__config.json'), 'utf8'));
  const errs = assertIssDocsParts({ meta, paths, config });
  assert.deepEqual(errs, [], errs.join('\n'));
});
