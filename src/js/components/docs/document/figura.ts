/**
 * figura.ts — el bloque ```iswc-figura de un markdown: un diagrama como SVG estático.
 *
 * El bloque lleva `{ "tipo": "iswc-er", "src": "<ruta>/<id>.json", "alt": "…" }`.
 * Junto al JSON viven `<id>.svg` y `<id>.png`. Se pinta un `<img>` perezoso con el
 * tamaño reservado y una barra con tres enlaces que abren en pestaña nueva: SVG, PNG
 * e Interactivo (el visor por URL del data-kit con `?kind` y `src` absoluto).
 * Es puro (texto a texto) para poder probarlo sin navegador.
 */

export const KINDS_FIGURA: readonly string[] = [
  'flowchart', 'sequence', 'class', 'state', 'er', 'block', 'component', 'mindmap', 'gantt',
  'timeline', 'org-chart', 'sankey', 'quadrant', 'venn', 'usecase', 'swimlane', 'journey',
];

export const VISOR_FIGURA = 'https://jeff-aporta.github.io/iswc-data-kit/dist/cdn/view/demo/estudio/view.html';

const ANCHO = 960;
const ALTO = 540;

/** `iswc-er`, `iswd-er-diagram`, `er-diagram` o `er` → `er`; desconocido → ''. */
export function kindDeTipo(tipo: unknown): string {
  const t = String(tipo ?? '').trim().toLowerCase().replace(/^isw[cd]-/, '').replace(/-diagram$/, '');
  if (t === 'orgchart') return 'org-chart';
  return KINDS_FIGURA.includes(t) ? t : '';
}

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export type RutasFigura = { rel: string, abs: string };

export type ResolverFigura = (src: string) => RutasFigura;

/** Convierte el cuerpo JSON de un bloque en el HTML de la figura; un bloque roto da un aviso legible. */
export function figuraHtml(cuerpo: string, resolver: ResolverFigura, visor: string = VISOR_FIGURA): string {
  let spec: Record<string, unknown>;
  try {
    spec = JSON.parse(cuerpo) as Record<string, unknown>;
  } catch {
    return aviso('El bloque iswc-figura no es JSON válido.');
  }
  const kind = kindDeTipo(spec?.tipo);
  const src = typeof spec?.src === 'string' ? spec.src.trim() : '';
  if (!kind) return aviso('El bloque iswc-figura trae un tipo desconocido.');
  if (!/\.json$/i.test(src)) return aviso('El bloque iswc-figura necesita «src» con la ruta del .json.');
  const alt = typeof spec.alt === 'string' ? spec.alt : '';
  const ancho = Number(spec.ancho) > 0 ? Math.round(Number(spec.ancho)) : ANCHO;
  const alto = Number(spec.alto) > 0 ? Math.round(Number(spec.alto)) : ALTO;
  const json = resolver(src);
  const svg = json.rel.replace(/\.json$/i, '.svg');
  const png = json.rel.replace(/\.json$/i, '.png');
  const interactivo = `${visor}?kind=${encodeURIComponent(kind)}&src=${encodeURIComponent(json.abs)}`;
  const enlace = (href: string, texto: string, etiqueta: string): string =>
    `<a href="${esc(href)}" target="_blank" rel="noopener" aria-label="${esc(etiqueta)}">${texto}</a>`;
  return [
    `<figure class="iswc-figura" data-kind="${kind}">`,
    `<img src="${esc(svg)}" alt="${esc(alt)}" width="${ancho}" height="${alto}" loading="lazy" decoding="async" style="max-width:100%;height:auto;aspect-ratio:${ancho}/${alto}">`,
    `<figcaption class="iswc-figura__barra" style="display:flex;flex-wrap:wrap;gap:.75rem" role="group" aria-label="Abrir el diagrama en una pestaña nueva">`,
    enlace(svg, 'SVG', 'Abrir el SVG en una pestaña nueva'),
    enlace(png, 'PNG', 'Abrir el PNG en una pestaña nueva'),
    enlace(interactivo, 'Interactivo', 'Abrir el diagrama interactivo en una pestaña nueva'),
    `</figcaption>`,
    `</figure>`,
  ].join('\n');
}

function aviso(texto: string): string {
  return `<p class="iswc-figura iswc-figura--error" role="alert">${esc(texto)}</p>`;
}

const FENCE = /^```iswc-figura[ \t]*\r?\n([\s\S]*?)\r?\n?```[ \t]*$/;

/** Si la parte es un bloque ```iswc-figura devuelve su HTML; si no, la deja igual. */
export function traducirFigura(parte: string, resolver: ResolverFigura, visor?: string): string {
  const m = parte.match(FENCE);
  return m ? figuraHtml(m[1] ?? '', resolver, visor) + '\n' : parte;
}
