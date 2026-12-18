/**
 * plugin.ts — el MANIFIESTO de plugin del visor (`dist/cdn/plugin.json`) y su REGISTRADOR (`docsLoader.min.mjs`).
 *
 * El visor es un plugin del ecosistema: el kit (`iswc-base`) lo enruta desde el catálogo aglomerado
 * (el registro del kit `agents/scripts/plugins.json` → `dist/cdn/catalogo.json`). Para que eso sea
 * posible, el visor publica el contrato `iswc-plugin/v1` (el mismo de `iswc-data-kit`): quién es, de
 * qué repo, con qué pin, qué tags publica, qué vistas, qué layouts y qué rutas.
 *
 * Dos reglas que este fichero cumple:
 *   - el pin del kit se LEE del repo (los ficheros que lo cargan): una sola fuente, y `deno task pin`
 *     la mantiene al día;
 *   - los tags de cada vista SALEN del cierre de imports del componente que la monta: una lista escrita
 *     a mano se desincroniza en silencio.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { SOURCE_FOLDERS, LAYOUTS, ROUTES, PUBLIC_ROUTES, VIEWS } from '../../src/js/kit-tags.ts';

const ROOT = join(import.meta.dirname!, '../..');
const OUT = join(ROOT, 'dist', 'cdn');
const FUENTES = join(ROOT, 'src', 'js', 'components', 'docs');
const APP = 'iswc-docs-kit';
const REPO = 'Jeff-Aporta/iswc-docs-kit';
const PREFIJO = 'docs-';
const TITULO = 'Visor de APIs ISWC';
const VERSION = '0.1.0';
const LOADER = 'docsLoader.min.mjs';
/** Raíces donde vive el pin del kit (las mismas que barre `deno task pin`). */
const RAICES_PIN = ['index.html', 'src', 'docs', 'view'];

/** Hash de contenido de un fichero publicado (6 caracteres): el mapa `hashes` del manifiesto. */
function hashDe(ruta: string): string {
  return createHash('sha256').update(readFileSync(ruta)).digest('hex').slice(0, 6);
}

/** Ficheros de una raíz (fichero o carpeta), con las extensiones que pueden llevar un pin. */
function archivos(raiz: string): string[] {
  const salida: string[] = [];
  const camina = (p: string): void => {
    if (!existsSync(p)) return;
    for (const e of readdirSync(p, { withFileTypes: true })) {
      const q = join(p, e.name);
      if (e.isDirectory()) {
        if (e.name === 'node_modules' || e.name === 'vendor' || e.name === 'dist') continue;
        camina(q);
        continue;
      }
      if (/\.(html|ts|js|mjs|json|css|scss|md)$/.test(e.name)) salida.push(q);
    }
  };
  for (const r of RAICES_PIN) {
    const p = join(ROOT, r);
    if (!existsSync(p)) continue;
    if (/\.(html|ts|js|mjs|json|css|scss|md)$/.test(r)) salida.push(p);
    else camina(p);
  }
  return salida;
}

/** El pin del kit: el único SHA de 40 hex con el que este repo carga el kit. */
export function pinDelKit(): string {
  const pines = new Set<string>();
  for (const f of archivos(ROOT)) {
    const t = readFileSync(f, 'utf8');
    for (const m of t.matchAll(/is-webcomponents@([0-9a-f]{40})/g)) pines.add(m[1]!);
  }
  if (pines.size !== 1) throw new Error(`plugin: el repo carga el kit con ${pines.size} pines: ${[...pines].join(', ')}`);
  return [...pines][0]!;
}

/** El fuente de un componente: su carpeta de dominio (`src/js/components/docs/<dominio>/`). */
function fuenteDe(tag: string): string {
  const dominio = SOURCE_FOLDERS[tag];
  return join(FUENTES, dominio ?? '', `${tag}.ts`);
}

/** Los componentes que importa un componente (sus hermanos `docs-*`), en el orden del fichero. */
function hermanos(tag: string): string[] {
  const fuente = fuenteDe(tag);
  if (!existsSync(fuente)) return [];
  const texto = readFileSync(fuente, 'utf8');
  const salida: string[] = [];
  for (const m of texto.matchAll(/(?:import|from)\s*['"](\.[^'"]+)['"]/g)) {
    const t = basename(resolve(dirname(fuente), m[1]!), '.js');
    if (!t.startsWith('docs-')) continue;
    if (!salida.includes(t)) salida.push(t);
  }
  return salida;
}

/** El cierre de componentes que necesita una vista (el componente de entrada y sus imports, transitivos). */
export function viewClosure(entrada: string): string[] {
  const vistos = new Set<string>();
  const pila = [entrada];
  while (pila.length) {
    const tag = pila.pop()!;
    if (vistos.has(tag)) continue;
    vistos.add(tag);
    for (const h of hermanos(tag)) if (!vistos.has(h)) pila.push(h);
  }
  return [...vistos].sort();
}

/** Los tags que publica el visor (los transversales + los de cada vista), con su módulo publicado. */
function tagsPublicados(): Record<string, string> {
  const salida: Record<string, string> = {};
  for (const [tag, ruta] of Object.entries(ROUTES)) {
    const publicado = join(OUT, `${ruta}.js`);
    if (!existsSync(publicado)) throw new Error(`plugin: el tag ${tag} no está publicado en ${relative(ROOT, publicado)}`);
    // La URL va SIN sello: los modulos publicados se importan entre si por ruta RELATIVA
    // (sin `?v=`), asi que con el sello el loader y los imports internos pedirian el
    // mismo modulo dos veces y el navegador evaluaria DOS instancias. La URL tiene que
    // ser UNA para todos; el SHA del repo ya rompe la cache.
    salida[tag] = `${ruta}.js`;
  }
  return salida;
}

/** El registrador del plugin: el que importa el enrutador del kit (`docsLoader.min.mjs`). */
function registrador(tags: Record<string, string>): string {
  const rutas = Object.values(tags);
  const pares = Object.keys(tags).map((tag, i) => `${JSON.stringify(tag)}:{href:u(${i}),type:"module"}`);
  return [
    'const L=globalThis.iswcLoader;',
    `if(!L)throw new Error("${PREFIJO.slice(0, -1)}Loader: falta iswcLoader (carga antes el loader del kit)");`,
    'const raiz=new URL("./",import.meta.url),',
    `c=${JSON.stringify(rutas)},`,
    'u=i=>new URL(c[i],raiz).href;',
    `L.registerApp({${pares.join(',')}},{installSheets:false});`,
    '',
  ].join('');
}

/** Escribe el manifiesto y el registrador en `dist/cdn/`. */
export function publicarPlugin(): { tags: number; vistas: number; rutas: number } {
  const tags = tagsPublicados();
  writeFileSync(join(OUT, LOADER), registrador(tags), 'utf8');
  const hashes: Record<string, string> = {};
  for (const [tag, href] of Object.entries(tags)) {
    const ruta = href.split('?')[0]!;
    hashes[ruta] = hashDe(join(OUT, ruta));
  }
  hashes[LOADER] = hashDe(join(OUT, LOADER));
  const vistas: Record<string, { titulo: string; ruta: string; tags: string[]; layout: string }> = {};
  for (const [nombre, vista] of Object.entries(VIEWS)) {
    if (!existsSync(join(ROOT, vista.route))) throw new Error(`plugin: la vista ${nombre} apunta a ${vista.route}, que no existe`);
    vistas[nombre] = { titulo: vista.title, ruta: vista.route, tags: viewClosure(vista.entry), layout: vista.layout };
  }
  const layouts: Record<string, { titulo: string; tags: string[] }> = {};
  for (const [nombre, layout] of Object.entries(LAYOUTS)) layouts[nombre] = { titulo: layout.title, tags: [...layout.tags] };
  const rutas: Record<string, string> = {};
  for (const [ruta, vista] of Object.entries(PUBLIC_ROUTES)) {
    if (!(vista in vistas)) throw new Error(`plugin: la ruta ${ruta} apunta a la vista ${vista}, que no está declarada`);
    rutas[ruta] = vista;
  }
  const manifiesto = {
    schema: 'iswc-plugin/v1',
    app: APP,
    repo: REPO,
    prefijo: PREFIJO,
    titulo: TITULO,
    version: VERSION,
    loader: LOADER,
    kit: { repo: 'Jeff-Aporta/is-webcomponents', sha: pinDelKit() },
    tags,
    deps: Object.fromEntries(Object.keys(tags).map((tag) => [tag, []])),
    hashes,
    vistas,
    layouts,
    rutas,
    build: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
  };
  writeFileSync(join(OUT, 'plugin.json'), `${JSON.stringify(manifiesto, null, 2)}\n`, 'utf8');
  return { tags: Object.keys(tags).length, vistas: Object.keys(vistas).length, rutas: Object.keys(rutas).length };
}
