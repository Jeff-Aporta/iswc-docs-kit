/**
 * prerender-diagramas.ts — convierte los bloques de diagrama vivos de una carpeta de .md en figuras estáticas.
 *
 * Por cada bloque ```iswc-<tipo> <atributos> con JSON escribe junto al .md, en `adjuntos/diagramas/`,
 * `<hoja>-<NN>.json` (la fuente), `<hoja>-<NN>.svg` y `<hoja>-<NN>.png` (renderizados con el componente real en
 * Chromium headless) y cambia el bloque por un ```iswc-figura. Un bloque iswc-figura que ya existe se vuelve a
 * renderizar solo si su .json cambió (el SVG lleva `data-fuente="<sha256 del json>"`) o falta el SVG o el PNG.
 * Correr dos veces no cambia nada.
 *
 * Uso: deno run -A agents/scripts/prerender-diagramas.ts --carpeta <dir con .md> [--solo-revisar]
 * Runbook: agents/runbooks/prerender-diagramas.md
 */
import { chromium } from 'npm:playwright@1.64.1';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { optimizarSvg, VERSION_SVG } from './svg-estilos.ts';
import { kindDeTipo } from '../../src/js/components/docs/document/figura.ts';

export const TAGS_POR_KIND: Record<string, string> = {
  flowchart: 'iswd-flowchart',
  sequence: 'iswd-sequence-diagram',
  class: 'iswd-class-diagram',
  state: 'iswd-state-diagram',
  er: 'iswd-er-diagram',
  block: 'iswd-block-diagram',
  component: 'iswd-component-diagram',
  mindmap: 'iswd-mindmap',
  gantt: 'iswd-gantt',
  timeline: 'iswd-timeline',
  'org-chart': 'iswd-org-chart',
  sankey: 'iswd-sankey-diagram',
  quadrant: 'iswd-quadrant-chart',
  venn: 'iswd-venn-diagram',
  usecase: 'iswd-use-case-diagram',
  swimlane: 'iswd-swimlane-diagram',
  journey: 'iswd-journey-map',
};

const CARPETA_ADJUNTOS = 'adjuntos/diagramas';
const FENCE = /^```(iswc-[a-z-]+)([^\r\n]*)\r?\n([\s\S]*?)\r?\n```[ \t]*$/gm;

export const sha = (texto: string): string => createHash('sha256').update(texto).digest('hex');

/** El SVG sale del json actual y con el formato optimizado vigente. */
export const svgAlDia = (svg: string, fuente: string): boolean => svg.includes(`data-fuente="${fuente}"`) && svg.includes(`data-opt="${VERSION_SVG}"`);

export type BloqueVivo = { inicio: number, fin: number, tag: string, atributos: string, cuerpo: string };

/** Los bloques ```iswc-<tipo> con tipo de diagrama conocido (no iswc-figura ni iswc-code, etc.). */
export function bloquesVivos(md: string): BloqueVivo[] {
  const salida: BloqueVivo[] = [];
  for (const m of md.matchAll(FENCE)) {
    if (m[1] === 'iswc-figura' || !kindDeTipo(m[1])) continue;
    salida.push({ inicio: m.index!, fin: m.index! + m[0].length, tag: m[1]!, atributos: (m[2] ?? '').trim(), cuerpo: m[3] ?? '' });
  }
  return salida;
}

/** Los atributos de la fence como pares: `a=b c="d e"` → { a: 'b', c: 'd e' }. */
export function leerAtributos(texto: string): Record<string, string> {
  const salida: Record<string, string> = {};
  for (const m of texto.matchAll(/([\w-]+)=(?:"([^"]*)"|(\S+))/g)) salida[m[1]!] = m[2] ?? m[3] ?? '';
  return salida;
}

type Medidas = { svg: string, ancho: number, alto: number };

async function servir(kit: string): Promise<{ base: string, apagar: () => Promise<void> }> {
  const pagina = `<!doctype html><html lang="es" data-theme="light" data-palette="contapyme"><head><meta charset="utf-8"><title>prerender</title>
<style>body{margin:0;background:#fff}#escenario{display:inline-block;padding:16px}</style></head><body><div id="escenario"></div>
<script type="module">
const { iswcLoader: L } = await import('${kit}/core/loader.min.js');
await L.loadPageStyles(['iswc-palettes-default']);
const optimizarSvg = ${optimizarSvg.toString()};
window.__listo = async (tag) => { await L.load(tag); await customElements.whenDefined(tag); return true; };
window.__pintar = async (tag, atributos, payload) => {
  const sitio = document.getElementById('escenario');
  sitio.replaceChildren();
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
  el.style.display = 'block';
  el.style.width = '960px';
  sitio.append(el);
  el.payload = payload;
  for (let i = 0; i < 200; i++) {
    const raiz = el.shadowRoot ?? el;
    const svg = raiz.querySelector('svg');
    if (svg && svg.querySelectorAll('*').length > 3) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  await new Promise((r) => setTimeout(r, 300));
  const svg = (el.shadowRoot ?? el).querySelector('svg');
  if (!svg) return null;
  const caja = svg.getBoundingClientRect();
  const clon = svg.cloneNode(true);
  clon.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const css = optimizarSvg(clon, [...(el.shadowRoot?.querySelectorAll('style') ?? [])].map((s) => s.textContent).join('\\n'));
  if (css) { const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = css; clon.insertBefore(st, clon.firstChild); }
  return { svg: clon.outerHTML, ancho: Math.ceil(caja.width), alto: Math.ceil(caja.height) };
};
window.__pagina = true;
</script></body></html>`;
  const ac = new AbortController();
  const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, () => new Response(pagina, { headers: { 'content-type': 'text/html; charset=utf-8' } }));
  return { base: `http://127.0.0.1:${(srv.addr as Deno.NetAddr).port}/`, apagar: async () => {
    ac.abort();
    await srv.finished;
  } };
}

const KIT_RE = /https:\/\/cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/is-webcomponents@[0-9a-f]{40}\/dist\/cdn/;

/** El kit núcleo: `--kit=<url de dist/cdn>` o, sin él, el pin del index.html de iswc-docs-kit (solo corriendo desde su checkout). */
export function kitDelRepo(kit?: string): string {
  if (kit) return kit.replace(/\/$/, '');
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  return html.match(KIT_RE)![0];
}

function listarMd(carpeta: string): string[] {
  const salida: string[] = [];
  for (const nombre of readdirSync(carpeta).sort()) {
    if (nombre === 'node_modules' || nombre.startsWith('.')) continue;
    const ruta = join(carpeta, nombre);
    if (statSync(ruta).isDirectory()) salida.push(...listarMd(ruta));
    else if (extname(nombre).toLowerCase() === '.md') salida.push(ruta);
  }
  return salida;
}

export type Resultado = { convertidos: number, regenerados: number, intactos: number, errores: string[] };

export async function prerender(carpeta: string, opciones: { soloRevisar?: boolean, kit?: string } = {}): Promise<Resultado> {
  const res: Resultado = { convertidos: 0, regenerados: 0, intactos: 0, errores: [] };
  const hojas = listarMd(carpeta);
  const trabajo = hojas.filter((h) => /```iswc-[a-z-]+/.test(readFileSync(h, 'utf8')));
  if (!trabajo.length) return res;
  const srv = opciones.soloRevisar ? null : await servir(kitDelRepo(opciones.kit));
  const browser = opciones.soloRevisar ? null : await chromium.launch({ headless: true });
  const page = browser ? await browser.newPage({ viewport: { width: 1100, height: 800 }, deviceScaleFactor: 2 }) : null;
  page?.on('pageerror', (e) => console.error('[prerender] error en la página: ' + e.message));
  const listos = new Set<string>();
  const pintar = async (tag: string, atributos: Record<string, string>, payload: unknown): Promise<Medidas | null> => {
    if (!page) return null;
    if (!listos.size) {
      await page.goto(srv!.base);
      await page.waitForFunction('window.__pagina === true', null, { timeout: 90_000 });
    }
    if (!listos.has(tag)) {
      await page.evaluate((t) => (window as unknown as { __listo(t: string): Promise<boolean> }).__listo(t), tag);
      listos.add(tag);
    }
    return await page.evaluate(
      ([t, a, p]) => (window as unknown as { __pintar(t: string, a: unknown, p: unknown): Promise<Medidas | null> }).__pintar(t as string, a, p),
      [tag, atributos, payload] as const,
    );
  };
  try {
    for (const hoja of trabajo) {
      const dir = dirname(hoja);
      const nombre = basename(hoja, extname(hoja)).replace(/[^\w-]+/g, '-');
      const adjuntos = join(dir, CARPETA_ADJUNTOS);
      let md = readFileSync(hoja, 'utf8');
      const recien = new Set<string>();
      const figura = async (idBase: string, spec: Record<string, unknown>, json: string): Promise<boolean> => {
        const kind = kindDeTipo(spec.tipo);
        const rutaJson = join(adjuntos, `${idBase}.json`);
        const rutaSvg = join(adjuntos, `${idBase}.svg`);
        const rutaPng = join(adjuntos, `${idBase}.png`);
        const fuente = sha(json);
        const al_dia = existsSync(rutaSvg) && existsSync(rutaPng) && svgAlDia(readFileSync(rutaSvg, 'utf8'), fuente);
        if (al_dia) return false;
        if (opciones.soloRevisar) {
          res.errores.push(`${relative(carpeta, rutaSvg)}: falta o está desactualizado`);
          return false;
        }
        const medidas = await pintar(TAGS_POR_KIND[kind]!, leerAtributos(String(spec.atributos ?? '')), JSON.parse(json));
        if (!medidas) {
          res.errores.push(`${relative(carpeta, hoja)}: ${idBase} no pintó ningún SVG`);
          return false;
        }
        mkdirSync(adjuntos, { recursive: true });
        writeFileSync(rutaJson, json);
        writeFileSync(rutaSvg, medidas.svg.replace(/^<svg /, `<svg data-fuente="${fuente}" data-opt="${VERSION_SVG}" `));
        const png = await page!.locator('#escenario > *').first().screenshot({ omitBackground: false });
        writeFileSync(rutaPng, png);
        spec.ancho = medidas.ancho;
        spec.alto = medidas.alto;
        return true;
      };
      const vivos = bloquesVivos(md);
      let delta = 0;
      for (const [i, b] of vivos.entries()) {
        const id = `${nombre}-${String(i + 1).padStart(2, '0')}`;
        let cuerpo: string;
        try {
          cuerpo = JSON.stringify(JSON.parse(b.cuerpo), null, 2);
        } catch {
          res.errores.push(`${relative(carpeta, hoja)}: el bloque ${b.tag} nº ${i + 1} no es JSON válido`);
          continue;
        }
        const spec: Record<string, unknown> = { tipo: b.tag, src: `${CARPETA_ADJUNTOS}/${id}.json`, alt: `Diagrama ${b.tag.replace('iswc-', '')} ${i + 1} de ${nombre}` };
        const atributos = leerAtributos(b.atributos);
        if (atributos.tab) spec.tab = atributos.tab;
        delete atributos.tab;
        const restantes = Object.entries(atributos).map(([k, v]) => (/\s/.test(v) ? `${k}="${v}"` : `${k}=${v}`)).join(' ');
        if (restantes) spec.atributos = restantes;
        try {
          if (await figura(id, spec, cuerpo)) {
            res.convertidos++;
            recien.add(id);
          }
          else if (opciones.soloRevisar) continue;
        } catch (e) {
          res.errores.push(`${relative(carpeta, hoja)}: ${id}: ${e instanceof Error ? e.message : e}`);
          continue;
        }
        const bloque = '```iswc-figura\n' + JSON.stringify(spec) + '\n```';
        md = md.slice(0, b.inicio + delta) + bloque + md.slice(b.fin + delta);
        delta += bloque.length - (b.fin - b.inicio);
      }
      // Figuras que ya existían: se regeneran si su .json cambió o falta el SVG o el PNG.
      for (const m of md.matchAll(/^```iswc-figura[ \t]*\r?\n([\s\S]*?)\r?\n```[ \t]*$/gm)) {
        let spec: Record<string, unknown>;
        try {
          spec = JSON.parse(m[1]!);
        } catch {
          res.errores.push(`${relative(carpeta, hoja)}: bloque iswc-figura con JSON roto`);
          continue;
        }
        const rutaJson = resolve(dir, String(spec.src ?? ''));
        if (!existsSync(rutaJson)) {
          res.errores.push(`${relative(carpeta, hoja)}: falta ${spec.src}`);
          continue;
        }
        const idBase = basename(rutaJson, '.json');
        if (recien.has(idBase)) continue;
        const json = readFileSync(rutaJson, 'utf8');
        const yaEra = existsSync(join(dirname(rutaJson), `${idBase}.svg`));
        try {
          if (await figura(idBase, spec, json)) {
            yaEra ? res.regenerados++ : res.convertidos++;
          } else if (!opciones.soloRevisar) {
            res.intactos++;
          }
        } catch (e) {
          res.errores.push(`${relative(carpeta, hoja)}: ${idBase}: ${e instanceof Error ? e.message : e}`);
        }
      }
      if (!opciones.soloRevisar) writeFileSync(hoja, md);
    }
  } finally {
    await browser?.close();
    await srv?.apagar();
  }
  return res;
}

if (import.meta.main) {
  const args = Deno.args;
  const i = args.indexOf('--carpeta');
  if (i < 0 || !args[i + 1]) {
    console.error('Uso: deno run -A agents/scripts/prerender-diagramas.ts --carpeta <dir con .md> [--solo-revisar] [--kit=<url>]');
    Deno.exit(2);
  }
  const kit = args.find((a) => a.startsWith('--kit='))?.slice(6);
  const r = await prerender(resolve(args[i + 1]!), { soloRevisar: args.includes('--solo-revisar'), kit });
  console.log(`[prerender] convertidos=${r.convertidos} regenerados=${r.regenerados} intactos=${r.intactos} errores=${r.errores.length}`);
  for (const e of r.errores) console.error(`[prerender] ${e}`);
  Deno.exit(r.errores.length ? 1 : 0);
}
