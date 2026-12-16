/**
 * kit-tags.ts — tags `is-*` que el visor carga con el loader del kit.
 *
 * Fuente de verdad para hosts (ISS PatyIA, demos, Pages): se publica en
 * `dist/cdn/js/kit-tags.js` y se importa antes de `L.load(...DOCS_KIT_TAGS)`.
 *
 * Si un `docs-*` empieza a usar otro tag del kit, añadirlo **aquí** (y en `agents/skills/llm-docs/SKILL.md`).
 * No duplicar la lista en el host: sin el tag el custom element no hace upgrade.
 */
export const DOCS_KIT_TAGS = [
  'iswc-button',
  'iswc-button-group',
  'iswc-copy-button',
  'iswc-dropdown',
  'iswc-dropdown-item',
  'iswc-checkbox',
  'iswc-input',
  'iswc-option',
  'iswc-select',
  'iswc-textarea',
  'iswc-file-input',
  'iswc-spinner',
  'iswc-tag',
  'iswc-theme-toggle',
  'iswc-palette-selector',
  'iswc-toast',
  'iswc-format-bytes',
  'iswc-format-date',
  'iswc-format-number',
  'iswc-relative-time',
  'iswc-callout',
  'iswc-details',
  'iswc-dialog',
  'iswc-divider',
  'iswc-drawer',
  'iswc-split-panel',
  'iswc-icon',
  'iswc-code',
  'iswc-md-render',
  // Docs (`x-iss-doc-md`): HTML embebido que `iswc-md-render` pinta por innerHTML.
  'iswd-flowchart',
  'iswd-sequence-diagram',
  'iswd-er-diagram',
  'iswd-diagram-lightbox',
] as const;

export type DocsKitTag = (typeof DOCS_KIT_TAGS)[number];

/**
 * Componentes propios, por dónde viven. Fuente única del registro: el loader (`docs-loader`),
 * el bundle de compatibilidad (`all.min.js`), la galería de demos y el guardián de registro
 * salen de aquí. Un componente nuevo se declara UNA vez, en la lista que le toca.
 *
 * - `DOCS_TAGS`: transversales (los usan los dos drivers).
 * - `VIEW_TAGS`: exclusivos de una vista → `VIEW_TAGS.<vista>` sigue declarando de qué
 *   vista es cada tag, aunque **el módulo vive en `src/js/components/docs/`**: en `view/`
 *   solo hay vistas (páginas), nunca componentes.
 * - `RUTAS`: tag → módulo publicado (relativo a `dist/cdn/`, sin extensión). Es el mapa
 *   explícito: el build publica lo que dice aquí, y el guardián lo comprueba.
 */
export const DOCS_TAGS = [
  'docs-method',
  'docs-path',
  'docs-json',
  'docs-doc',
  'docs-home',
  'docs-params',
  'docs-body',
  'docs-try',
  'docs-auth',
  'docs-export',
  'docs-doc-reload',
  'docs-doc-actions',
  'docs-layout',
  'docs-book',
  'docs-driver-switch',
  'docs-viewer',
] as const;

export const VIEW_TAGS = {
  app: ['docs-responses', 'docs-operation', 'docs-tag-group', 'docs-info', 'docs-server', 'docs-nav', 'docs-app'],
  minidoc: ['docs-minidoc-code', 'docs-minidoc-view', 'docs-minidoc'],
} as const satisfies Record<string, readonly `docs-${string}`[]>;

/** Alias del ecosistema: `APP_TAGS` son los componentes transversales de la app. */
export const APP_TAGS: readonly string[] = DOCS_TAGS;

export type DocsTag = (typeof DOCS_TAGS)[number] | (typeof VIEW_TAGS)[keyof typeof VIEW_TAGS][number];
export type DocsVista = keyof typeof VIEW_TAGS;

/**
 * Ruta publicada de cada componente propio (relativa a `dist/cdn/`, SIN extensión).
 *
 * Todos los componentes —transversales y de vista— viven bajo `src/js/components/docs/`
 * (la regla del autor: en `view/` solo hay vistas, nunca componentes). El mapa es
 * explícito para que una ruta publicada nunca se deduzca de una fórmula.
 */
export const RUTAS: Record<string, string> = Object.fromEntries(
  [...DOCS_TAGS, ...Object.values(VIEW_TAGS).flat()].map((tag) => [tag, `js/components/docs/${tag}`]),
);

/** Carpeta publicada (relativa a `dist/cdn/`) de un componente propio; `null` si no es nuestro. */
export function rutaComponente(tag: string): string | null {
  const ruta = RUTAS[tag];
  if (!ruta) return null;
  return `${ruta.slice(0, ruta.lastIndexOf('/') + 1)}`;
}

/** Todos los tags propios: transversales + los de cada vista. */
export function tagsPropios(): string[] {
  return [...DOCS_TAGS, ...Object.values(VIEW_TAGS).flat()];
}

/**
 * Las VISTAS que publica el visor (el contrato `iswc-plugin/v1`): cada vista es una página del repo
 * (`ruta`, relativa al repo) y el componente que la monta (`entrada`).
 *
 * Los tags de cada vista NO se escriben aquí: salen del cierre de imports del componente de entrada
 * (el build los calcula), porque una lista escrita a mano se desincroniza en silencio.
 */
export const VISTAS = {
  app: { titulo: 'Visor app', ruta: 'view/app/index.html', layout: 'app', entrada: 'docs-app' },
  minidoc: { titulo: 'Visor minidoc', ruta: 'view/minidoc/index.html', layout: 'minidoc', entrada: 'docs-minidoc' },
} as const satisfies Record<string, { titulo: string; ruta: string; layout: string; entrada: string }>;

/** Los LAYOUTS (armazones) de cada driver: los tags con los que se monta la vista. */
export const LAYOUTS = {
  app: { titulo: 'Visor app', tags: ['docs-app', 'docs-nav'] },
  minidoc: { titulo: 'Visor minidoc', tags: ['docs-minidoc', 'docs-minidoc-view', 'docs-layout'] },
} as const satisfies Record<string, { titulo: string; tags: readonly string[] }>;

/** Las RUTAS públicas que abre el visor (el gateway enruta por ruta): ruta → vista. */
export const RUTAS_PUBLICAS = {
  '/docs': 'app',
  '/docs/minidoc': 'minidoc',
} as const satisfies Record<string, string>;