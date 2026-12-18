/**
 * build.ts — compila `src/js/**` a JavaScript plano en `dist/cdn/` (patrón ISW).
 *
 * Sin bundler en runtime: cada `.ts` se transpila por separado (esbuild quita tipos y minifica) y
 * el árbol se espeja:
 *
 *   src/js/<ruta>.ts            → dist/cdn/js/<ruta>.js
 *   <ruta>.scss  (sass)         → dist/cdn/<misma ruta>.css   (staging en `.tmp-scss/`, como ISW)
 *
 * Las hojas quedan hermanas de su módulo: es el contrato de `adoptCss(shadow, import.meta.url)`.
 *
 * `view/` NO se compila: desde la regla del autor (10-dic-2026) en `view/` solo hay
 * vistas (páginas HTML), ningún componente. Todo lo publicado vive bajo `dist/cdn/js/`;
 * el build **no deja nada** en `dist/cdn/view/`.
 *
 * Excepciones, todas explícitas:
 *   - `boot.ts`, `sheets.ts`: scripts planos (IIFE) en la raíz de `dist/cdn/`; corren síncronos en
 *     `<head>` antes que ningún módulo.
 *   - `js/base/zod.ts`: se empaqueta con zod dentro (el navegador no resuelve `import "zod"`).
 *   - `js/components/docs/all.ts`: barril → `dist/cdn/all.min.js` (bundle de compatibilidad).
 *   - `js/domain/render/iss-docs-md.ts`: además, `iss-docs-md.min.js` en un solo ESM para hosts Deno/Workers.
 *
 * El plugin del ecosistema: `dist/cdn/plugin.json` (contrato `iswc-plugin/v1`) y `dist/cdn/docsLoader.min.mjs`
 * (el registrador que importa el enrutador del kit). Los escribe `agents/scripts/plugin.ts`.
 *
 * `.d.ts` de todo lo publicado (tsc a `.tmp-dts/` y se espeja igual que los `.js`).
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import esbuild from 'esbuild';
import * as sass from 'sass';
import { publicarPlugin } from './plugin.ts';

const ROOT = join(import.meta.dirname!, '../..');
const SRC = join(ROOT, 'src');
const JS = join(SRC, 'js');
const OUT = join(ROOT, 'dist', 'cdn');
const STAGING = join(ROOT, '.tmp-scss');
const DTS = join(ROOT, '.tmp-dts');

const BARRIL = join(JS, 'components', 'docs', 'all.ts');
const ZOD = join(JS, 'base', 'zod.ts');
const MD = join(JS, 'domain', 'render', 'iss-docs-md.ts');
const PIEZAS = join(JS, 'domain', 'render', 'iss-docs-parts.ts');
const PLANOS = new Set(['boot.ts', 'sheets.ts']);
/** Fuentes que no se publican como módulo (barriles y tipos). */
const NO_MODULO = (f: string) => f === BARRIL || f.endsWith('.d.ts') || f.endsWith('.test.ts') || f.includes(`${sep}tests${sep}`) || f.includes(`${sep}stagehand${sep}`);

/** Sello del build (UTC al segundo): caduca la geometría persistida (`js/core/version.ts`). */
const SELLO = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const DEFINE = { __DOCS_BUILD__: JSON.stringify(SELLO) };

const listar = (dir: string, ext: string): string[] =>
  !existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true }).flatMap((e): string[] => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name.startsWith('.') || e.name === 'node_modules' ? [] : listar(p, ext);
    return e.name.endsWith(ext) ? [p] : [];
  });

/**
 * RUTA PÚBLICA: el árbol de fuentes se reorganiza (dominios, inglés), pero la ruta publicada NO
 * cambia en esta ola (plan de idioma §3.1: primero se publica el SHA nuevo con los nombres viejos;
 * el nombre nuevo se publica en la ola siguiente). Estos mapas son el puente fuente → publicado.
 *
 * - Las carpetas por dominio se aplanan al publicar: `src/js/core/config/nav.ts` → `js/core/nav.js`.
 * - Los ficheros con nombre heredado conservan su nombre público: `component.ts` → `componente.js`.
 */
const PUBLIC_PATHS: [RegExp, string][] = [
  [/^js\/domain\/diagrams\//, 'js/dominio/diagramas/'],
  [/^js\/domain\/[^/]+\//, 'js/dominio/'],
  [/^js\/core\/[^/]+\//, 'js/core/'],
  [/^js\/components\/docs\/[^/]+\//, 'js/components/docs/'],
];
const PUBLIC_NAMES: Record<string, string> = {
  'js/base/component.ts': 'js/base/componente.ts',
  'js/core/config/legacy.ts': 'js/core/legado.ts',
  'js/sheets.ts': 'js/hojas.ts',
  'js/domain/spec/document.schema.ts': 'js/dominio/documento.schema.ts',
  'js/domain/spec/document-strict.schemas.ts': 'js/dominio/documento-estricto.schemas.ts',
  'js/domain/ops/operation-sequence.ts': 'js/dominio/operacion-secuencia.ts',
  'js/domain/render/iss-docs-parts.ts': 'js/dominio/iss-docs-piezas.ts',
  'js/domain/diagrams/tk-diagram2mmd.ts': 'js/dominio/diagramas/tk-diagrama2mmd.ts',
  'js/domain/diagrams/tk-diagram2webcomponents.ts': 'js/dominio/diagramas/tk-diagrama2webcomponents.ts',
};

/** Ruta publicada de un fuente, relativa a `src/` (misma extensión que el fuente). */
function rutaPublicada(fuente: string): string {
  const rel = relative(SRC, fuente).split(sep).join('/');
  const nombre = PUBLIC_NAMES[rel] ?? rel;
  for (const [re, destino] of PUBLIC_PATHS) if (re.test(nombre)) return nombre.replace(re, destino);
  return nombre;
}

/** Ruta publicada de una fuente (`src/js/x.ts` → `dist/cdn/js/x.js`). */
function destino(fuente: string, ext?: string): string {
  const rel = rutaPublicada(fuente);
  const salida = join(OUT, ext ? rel.replace(/\.[^.]+$/, ext) : rel);
  mkdirSync(dirname(salida), { recursive: true });
  return salida;
}

/** El fuente que apunta a un import relativo (`../../base/component.js` → el `.ts` real). */
function resolverFuente(fuente: string, spec: string): string | null {
  const base = resolve(dirname(fuente), spec);
  for (const cand of [base.replace(/\.js$/, '.ts'), base, base.replace(/\.js$/, '.d.ts'), join(base, 'index.ts')]) {
    if (existsSync(cand) && statSync(cand).isFile()) return cand;
  }
  return null;
}

/**
 * Reescribe los import relativos de un módulo publicado: la ruta pública no es la del fuente.
 * Sin esto, un módulo movido de carpeta dejaría de encontrar a sus hermanos en `dist/cdn`.
 */
function reescribirImports(codigo: string, fuente: string, ext: string): string {
  return codigo.replace(/((?:from|import)\s*\(?\s*")(\.[^"]+)(")/g, (todo, antes, spec, despues) => {
    const destinoFuente = resolverFuente(fuente, spec);
    if (!destinoFuente) return todo;
    const publicado = rutaPublicada(destinoFuente).replace(/\.ts$/, ext);
    let rel = relative(dirname(destino(fuente, ext)), join(OUT, publicado)).split(sep).join('/');
    if (!rel.startsWith('.')) rel = './' + rel;
    return `${antes}${rel}${despues}`;
  });
}

/** SCSS → `.tmp-scss/<ruta>.css` (expandido; esbuild minifica después). */
function compilarScss(): string[] {
  rmSync(STAGING, { recursive: true, force: true });
  const salidas: string[] = [];
  for (const scss of listar(SRC, '.scss')) {
    if (basename(scss).startsWith('_')) continue; // parciales: solo se importan
    const css = sass.compile(scss, {
      style: 'expanded',
      loadPaths: [dirname(scss), join(SRC, 'styles'), join(SRC, 'vendor', 'is-webcomponents', 'styles'), SRC],
    }).css;
    const staged = join(STAGING, relative(ROOT, scss)).replace(/\.scss$/, '.css');
    mkdirSync(dirname(staged), { recursive: true });
    writeFileSync(staged, css);
    salidas.push(staged);
  }
  return salidas;
}

/** Fuente real de una hoja en staging: `.tmp-scss/src/js/x.css` → `src/js/x.css`. */
const fuenteDeStaging = (staged: string) => join(ROOT, relative(STAGING, staged));

async function compilar() {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });

  const ts = listar(JS, '.ts').filter((f) => !NO_MODULO(f));
  const planos = ts.filter((f) => dirname(f) === JS && PLANOS.has(basename(f)));
  const modulos = ts.filter((f) => !planos.includes(f));

  for (const f of modulos) {
    const r = await esbuild.build({
      entryPoints: [f],
      bundle: f === ZOD,
      write: false,
      format: 'esm',
      target: 'es2022',
      minify: true,
      define: DEFINE,
      loader: { '.ts': 'ts' },
    });
    const codigo = r.outputFiles![0]!.text;
    writeFileSync(destino(f, '.js'), reescribirImports(codigo, f, '.js'));
  }

  for (const f of planos) {
    const r = await esbuild.transform(readFileSync(f, 'utf8'), { loader: 'ts', target: 'es2019', format: 'iife', legalComments: 'none' });
    // Los scripts planos viven en la RAÍZ del CDN; su nombre público es el heredado (`hojas.js`).
    const nombrePlano = basename(rutaPublicada(f)).replace(/\.ts$/, '.js');
    writeFileSync(join(OUT, nombrePlano), r.code);
  }

  // Hojas: SCSS compilado + `.css` que aún no se haya migrado (los hermanos de componentes y estilos).
  const scss = compilarScss();
  const cssSueltos = listar(join(JS, 'components'), '.css');
  for (const [entrada, fuente] of [...scss.map((s) => [s, fuenteDeStaging(s)] as const), ...cssSueltos.map((c) => [c, c] as const)]) {
    const r = await esbuild.build({ entryPoints: [entrada], bundle: false, write: false, minify: true, loader: { '.css': 'css' } });
    writeFileSync(destino(fuente.replace(/\.scss$/, '.css')), r.outputFiles![0]!.text);
  }

  // `all.min.js`: todos los componentes en un módulo (compatibilidad). El barril fija la raíz de hojas.
  const bundle = await esbuild.build({ entryPoints: [BARRIL], bundle: true, write: false, format: 'esm', target: 'es2022', minify: true, define: DEFINE });
  writeFileSync(join(OUT, 'all.min.js'), bundle.outputFiles![0]!.text);

  const md = await esbuild.build({ entryPoints: [MD], bundle: true, write: false, format: 'esm', target: 'es2022', minify: true });
  writeFileSync(destino(MD, '.min.js'), md.outputFiles![0]!.text);

  // Contrato público para agentes y hosts Deno.
  copyFileSync(join(ROOT, 'agents', 'skills', 'llm-docs', 'README.md'), join(OUT, 'LLM.md'));
  mkdirSync(join(OUT, 'types'), { recursive: true });
  copyFileSync(join(SRC, 'docs.d.ts'), join(OUT, 'types', 'docs.d.ts'));
  // El `.ts` de las piezas se publica tal cual (lo consumen hosts Deno): sus import se reescriben
  // a la ruta pública, que no es la del fuente.
  writeFileSync(destino(PIEZAS), reescribirImports(readFileSync(PIEZAS, 'utf8'), PIEZAS, '.ts'));

  await declaraciones();
  const docs = await compilarDocs();
  const plugin = publicarPlugin();
  // El staging es temporal: no se queda en el disco (el autor, 11-dic-2026).
  rmSync(STAGING, { recursive: true, force: true });
  return { modulos: modulos.length, planos: planos.length, hojas: scss.length + cssSueltos.length, docs, plugin };
}

/** `.d.ts` de todo lo publicado: tsc a `.tmp-dts/` y se espeja como los `.js`. */
async function declaraciones() {
  rmSync(DTS, { recursive: true, force: true });
  const tsc = await new Deno.Command(Deno.execPath(), {
    args: ['run', '-A', 'npm:typescript@5.9.3/tsc', '-p', 'tsconfig.cdn.json'],
    cwd: ROOT,
    stdout: 'inherit',
    stderr: 'inherit',
  }).output();
  if (!tsc.success) throw new Error('tsc -p tsconfig.cdn.json falló');
  for (const d of listar(DTS, '.d.ts')) {
    const rel = relative(DTS, d);
    const fuente = join(ROOT, rel.replace(/\.d\.ts$/, '.ts'));
    if (!rel.startsWith(`src${sep}js`)) continue;
    const salida = destino(fuente, '.d.ts');
    writeFileSync(salida, reescribirImports(readFileSync(d, 'utf8'), fuente, '.d.ts'));
  }
  rmSync(DTS, { recursive: true, force: true });
}

/**
 * Transpila los scripts de `docs/` dejando el `.js` al lado del `.ts` (sitio estático que consume
 * `dist/cdn/` como cualquier host). `preview-boot` corre como `<script>` clásico.
 */
async function compilarDocs() {
  const DOCS = join(ROOT, 'docs');
  const CLASICOS = new Set(['preview-boot.ts']);
  const fuentes = listar(DOCS, '.ts').filter((f) => !f.endsWith('.d.ts'));
  for (const f of fuentes) {
    const r = await esbuild.transform(readFileSync(f, 'utf8'), {
      loader: 'ts',
      target: 'es2022',
      format: CLASICOS.has(basename(f)) ? 'iife' : 'esm',
      legalComments: 'none',
    });
    writeFileSync(f.replace(/\.ts$/, '.js'), r.code);
  }
  return fuentes.length;
}

const r = await compilar();
console.log(`dist/cdn: ${r.modulos} módulos + ${r.hojas} hojas + ${r.planos} scripts planos + all.min.js · docs: ${r.docs} scripts · plugin: ${r.plugin.tags} tags, ${r.plugin.vistas} vistas, ${r.plugin.rutas} rutas · build ${SELLO}`);

if (!Deno.args.includes('--watch')) await esbuild.stop();
else {
  const { watch } = await import('node:fs');
  let pendiente: ReturnType<typeof setTimeout> | undefined;
  for (const dir of [SRC]) {
    watch(dir, { recursive: true }, (_e, archivo) => {
      if (!archivo || !/\.(ts|scss|css|md)$/.test(archivo)) return;
      clearTimeout(pendiente);
      pendiente = setTimeout(async () => {
        try {
          const x = await compilar();
          console.log(`[watch] ${archivo} → ${x.modulos} módulos + ${x.hojas} hojas`);
        } catch (e) {
          console.error('[watch]', e instanceof Error ? e.message : e);
        }
      }, 80);
    });
  }
  console.log('[watch] esperando cambios en src/…');
}
