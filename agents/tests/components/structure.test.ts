/**
 * structure.test.ts — guardianes de las reglas del proyecto.
 *
 * Todos cazan el mismo tipo de fallo: **dos fuentes que deberían decir lo
 * mismo se separan sin que nada se rompa**. El build sigue verde, el navegador
 * pinta, y el componente se queda sin CSS o fuera de la galería.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, basename, dirname, relative, resolve } from 'node:path';
import { BARRIL, BASE_COMPONENT, COMPONENTS, fuente, publicado } from '../routes.ts';
import { readPage } from '../read-page.ts';

const ROOT = new URL('../../..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const DIST = join(ROOT, 'dist', 'cdn');
const DOCS = join(ROOT, 'docs');
const components = COMPONENTS;

test('cada componente tiene su .scss hermano', () => {
  // El error que este proyecto no repite: CSS embebido en el .ts. Sin el
  // hermano, `adoptCss` pide un 404 y el componente se pinta sin estilos.
  for (const c of components) {
    assert.ok(existsSync(fuente(c, 'scss')), `falta la hoja hermana ${c}.scss`);
  }
});

test('ningún .ts lleva CSS embebido', () => {
  for (const archivo of [...components.map((c) => fuente(c, 'ts')), BASE_COMPONENT]) {
    const c = basename(archivo, '.ts');
    const src = readFileSync(archivo, 'utf8');
    assert.ok(
      !/\/\*\s*css\s*\*\/\s*`/.test(src),
      `${c}.ts tiene un bloque \`/* css */\`: el CSS va en el .css hermano`,
    );
    assert.ok(
      !/(const|let)\s+\w*[cC]ss\w*\s*(:\s*string\s*)?=\s*`/.test(src),
      `${c}.ts declara CSS en una constante: el CSS va en el .css hermano`,
    );
  }
});

test('cada componente adopta su CSS y declara el nombre de su hoja', () => {
  // El nombre explícito es lo que hace que el bundle `all.min.js` funcione: sin
  // él, `import.meta.url` vale lo mismo para todos los módulos del bundle y la
  // hoja derivada (`sw.all.css`) no existe. Componente sin estilos, sin error.
  for (const c of components) {
    const src = readFileSync(fuente(c, 'ts'), 'utf8');
    const esManual = !src.includes('createComponent<');

    if (esManual) {
      assert.ok(
        src.includes(`adoptCss(this.#root, import.meta.url, '${c}')`),
        `${c}.ts no adopta su hoja nombrándola '${c}'`,
      );
    } else {
      assert.ok(
        src.includes('createComponent<') && src.includes(`  '${c}',`),
        `${c}.ts no pasa '${c}' como nombre de hoja a createComponent`,
      );
    }
  }
});

test('el build deja .js y .css hermanos de cada componente en dist/cdn', () => {
  for (const c of components) {
    assert.ok(existsSync(publicado(c, 'js')), `falta ${c}.js publicado`);
    assert.ok(existsSync(publicado(c, 'css')), `falta ${c}.css publicado`);
  }
});

test('todo import relativo de dist/cdn resuelve a un archivo real', () => {
  // El dist es espejo de src/, así que los import con carpetas (`../../js/x.js`) son
  // correctos — antes se aplanaba y había que reescribirlos. Lo que importa ahora es que
  // apunten a algo que exista: un 404 impide que el módulo entero se ejecute, y no se ve
  // hasta que el navegador pide el archivo.
  const rotos = [];
  const recorrer = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) { recorrer(p); continue; }
      if (!e.name.endsWith('.js')) continue;
      const src = readFileSync(p, 'utf8');
      for (const m of src.matchAll(/(?:from|import)"(\.[^"]*)"/g)) {
        if (!existsSync(join(dirname(p), m[1]))) rotos.push(`${relative(DIST, p)} → ${m[1]}`);
      }
    }
  };
  recorrer(DIST);
  assert.deepEqual(rotos, [], `imports rotos en dist/cdn: ${rotos.join(', ')}`);
});

test('la portada y el playground cargan el bundle que trae todos los componentes', () => {
  // La raíz es la portada (hero + visor) y `view/demo/` es el playground: las dos cargan el bundle.
  const html = readPage(join(ROOT, 'view', 'demo', 'index.html'));
  // Un custom element que no se importa no hace upgrade: el tag queda en el DOM sin shadow y
  // la vista sale vacía, sin ningún error en consola. Antes se listaban los 16 módulos aquí;
  // ahora entra el bundle, y de que el bundle los traiga todos se encarga el test del barril.
  assert.ok(html.includes('dist/cdn/all.min.js'), 'el playground no carga dist/cdn/all.min.js');
  assert.ok(
    !/dist\/cdn\/docs-[a-z-]+\.js/.test(html),
    'el playground vuelve a listar módulos sueltos: con el bundle sobran y se cargarían dos veces',
  );

  // La portada carga el mismo bundle: el visor entero cabe en un módulo.
  const portada = readPage(join(ROOT, 'index.html'));
  assert.ok(portada.includes('dist/cdn/all.min.js'), 'index.html no carga dist/cdn/all.min.js');
});

test('el barril all.ts incluye todos los componentes', () => {
  const src = readFileSync(BARRIL, 'utf8');
  for (const c of components) {
    assert.ok(src.includes(`/${c}.js'`), `all.ts no importa ${c}.js`);
  }
});

test('cada componente tiene entrada en el manifest y su página en disco', async () => {
  const { default: manifest, components: enManifest, pages } = await import('../../../docs/manifest.js');
  const tags = new Set(enManifest.map((m) => m.tag));

  for (const c of components) {
    assert.ok(tags.has(c), `${c} no está en docs/manifest.js`);
  }
  // Las páginas de prosa no son componentes: no deben colarse en `components`.
  const fantasmas = [...tags].filter((t) => !components.includes(t));
  assert.deepEqual(fantasmas, [], `el manifest lista components que no existen: ${fantasmas.join(', ')}`);

  // Toda entrada —prosa o componente— tiene que apuntar a un archivo real.
  for (const entrada of manifest) {
    assert.ok(existsSync(join(DOCS, entrada.page)), `falta docs/${entrada.page}`);
  }
  // Y el índice necesita una portada: es la entrada por defecto del shell.
  assert.ok(pages.some((p) => p.tag === 'inicio'), 'el manifest no declara la portada `inicio`');
});

test('las páginas de docs resuelven dist/cdn con la profundidad correcta', () => {
  // Cada página de `docs/` (previews y pages, en sus carpetas de dominio) apunta al CDN con
  // rutas relativas. Con un nivel de más o de menos, el import cae en un directorio que no
  // existe y la página sale en blanco sin ningún error visible: lo que se vigila es que la
  // ruta APUNTE A UN ARCHIVO REAL.
  const rotas: string[] = [];
  const camina = (dir: string): void => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) { camina(p); continue; }
      if (!e.name.endsWith('.html')) continue;
      const src = readFileSync(p, 'utf8');
      for (const m of src.matchAll(/(?:from|import|src=|href=)\s*['"]((?:\.\.\/)+(?:dist|src|view)\/[^'"]*)['"]/g)) {
        if (!existsSync(resolve(dirname(p), m[1]!))) rotas.push(`${relative(DOCS, p)} → ${m[1]}`);
      }
    }
  };
  camina(DOCS);
  assert.deepEqual(rotas, [], `páginas de docs con rutas rotas: ${rotas.join(', ')}`);
});
