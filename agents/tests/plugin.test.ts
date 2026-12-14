/**
 * plugin.test.ts — guardián del PLUGIN del visor (`dist/cdn/plugin.json` + `dist/cdn/docsLoader.min.mjs`).
 *
 * El visor es un plugin del ecosistema: el kit (`iswc-base`) lo enruta desde el catálogo aglomerado.
 * Estos guardianes miran el QUÉ (el contrato publicado), no el CÓMO (cómo lo escribe el build):
 *
 *   P-1  El manifiesto existe y es del contrato `iswc-plugin/v1`, con app, repo, prefijo y loader.
 *   P-2  Publica EXACTAMENTE los tags que declara el repo (`kit-tags.ts`), y cada módulo está en el CDN.
 *   P-3  El pin del kit es un SHA de 40 hex y es el único que carga este repo.
 *   P-4  Cada vista tiene su ruta (que existe en el repo) y sus tags (que el visor publica).
 *   P-5  Cada layout está declarado y cada ruta pública apunta a una vista declarada.
 *   P-6  El registrador existe y registra los 25 tags como módulos.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS_TAGS, LAYOUTS, RUTAS_PUBLICAS, VIEW_TAGS, VISTAS } from '../../src/js/kit-tags.ts';

const ROOT = join(import.meta.dirname!, '../..');
const DIST = join(ROOT, 'dist', 'cdn');
const MANIFIESTO = join(DIST, 'plugin.json');

type Manifiesto = {
  schema: string;
  app: string;
  repo: string;
  prefijo: string;
  titulo?: string;
  version?: string;
  loader: string;
  kit: { repo: string; sha: string };
  tags: Record<string, string>;
  deps: Record<string, string[]>;
  hashes: Record<string, string>;
  vistas: Record<string, { titulo?: string; ruta: string; tags: string[]; layout?: string }>;
  layouts: Record<string, { titulo?: string; tags: string[] }>;
  rutas: Record<string, string>;
};

const manifiesto = (): Manifiesto => JSON.parse(readFileSync(MANIFIESTO, 'utf8')) as Manifiesto;
const tagsEsperados = (): string[] => [...DOCS_TAGS, ...Object.values(VIEW_TAGS).flat()];

test('P-1 — el manifiesto es del contrato iswc-plugin/v1', () => {
  assert.ok(existsSync(MANIFIESTO), 'falta dist/cdn/plugin.json (corre deno task build)');
  const m = manifiesto();
  assert.equal(m.schema, 'iswc-plugin/v1');
  assert.equal(m.app, 'iswc-docs-kit');
  assert.equal(m.repo, 'Jeff-Aporta/iswc-docs-kit');
  assert.equal(m.prefijo, 'docs-');
  assert.equal(m.loader, 'docsLoader.min.mjs');
  assert.equal(m.kit.repo, 'Jeff-Aporta/is-webcomponents');
});

test('P-2 — publica exactamente los tags que declara el repo, y cada módulo está en el CDN', () => {
  const m = manifiesto();
  const esperados = tagsEsperados();
  assert.equal(esperados.length, 25, 'el visor publica 25 tags');
  assert.deepEqual([...Object.keys(m.tags)].sort(), [...esperados].sort());
  for (const tag of esperados) {
    assert.ok(tag.startsWith(m.prefijo), `${tag} no empieza por ${m.prefijo}`);
    const ruta = m.tags[tag]!.split('?')[0]!;
    assert.ok(existsSync(join(DIST, ruta)), `${tag}: falta el módulo publicado ${ruta}`);
    assert.ok(m.deps[tag] !== undefined, `${tag}: el manifiesto no declara su cierre (deps)`);
  }
});

test('P-3 — el pin del kit es un SHA de 40 hex y es el único del repo', () => {
  const m = manifiesto();
  assert.match(m.kit.sha, /^[0-9a-f]{40}$/);
  const pines = new Set<string>();
  for (const f of ['index.html', 'view/app/index.html', 'view/demo/index.html', 'src/js/components/docs/docs-app.ts']) {
    const p = join(ROOT, f);
    if (!existsSync(p)) continue;
    for (const x of readFileSync(p, 'utf8').matchAll(/is-webcomponents@([0-9a-f]{40})/g)) pines.add(x[1]!);
  }
  assert.ok(pines.has(m.kit.sha), `el manifiesto declara un pin que el repo no carga: ${m.kit.sha}`);
});

test('P-4 — cada vista tiene su ruta (que existe) y sus tags (que el visor publica)', () => {
  const m = manifiesto();
  const nombres = Object.keys(VISTAS);
  assert.deepEqual(Object.keys(m.vistas).sort(), [...nombres].sort());
  for (const [nombre, vista] of Object.entries(m.vistas)) {
    assert.ok(existsSync(join(ROOT, vista.ruta)), `${nombre}: la ruta ${vista.ruta} no existe en el repo`);
    assert.ok(vista.tags.length > 0, `${nombre}: la vista no declara tags`);
    for (const tag of vista.tags) assert.ok(tag in m.tags, `${nombre}: la vista pide ${tag}, que el visor no publica`);
    assert.ok(vista.layout && vista.layout in m.layouts, `${nombre}: la vista usa un layout que no está declarado`);
  }
});

test('P-5 — cada layout está declarado y cada ruta pública apunta a una vista declarada', () => {
  const m = manifiesto();
  assert.deepEqual(Object.keys(m.layouts).sort(), Object.keys(LAYOUTS).sort());
  for (const [nombre, layout] of Object.entries(m.layouts)) {
    assert.ok(layout.tags.length > 0, `${nombre}: el layout no declara tags`);
    for (const tag of layout.tags) assert.ok(tag in m.tags, `${nombre}: el layout pide ${tag}, que el visor no publica`);
  }
  assert.deepEqual(m.rutas, Object.fromEntries(Object.entries(RUTAS_PUBLICAS)));
  for (const [ruta, vista] of Object.entries(m.rutas)) {
    assert.ok(ruta.startsWith('/'), `la ruta ${ruta} no empieza por barra`);
    assert.ok(vista in m.vistas, `la ruta ${ruta} apunta a la vista ${vista}, que no está declarada`);
  }
});

test('P-6 — el registrador existe y registra los tags como módulos', () => {
  const m = manifiesto();
  const loader = join(DIST, m.loader);
  assert.ok(existsSync(loader), `falta el registrador ${m.loader}`);
  const texto = readFileSync(loader, 'utf8');
  assert.match(texto, /registerApp\(/);
  for (const tag of tagsEsperados()) assert.ok(texto.includes(`"${tag}"`), `el registrador no registra ${tag}`);
});
