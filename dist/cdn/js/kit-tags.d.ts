/**
 * kit-tags.ts — tags `is-*` que el visor carga con el loader del kit.
 *
 * Fuente de verdad para hosts (ISS PatyIA, demos, Pages): se publica en
 * `dist/cdn/js/kit-tags.js` y se importa antes de `L.load(...DOCS_KIT_TAGS)`.
 *
 * Si un `docs-*` empieza a usar otro tag del kit, añadirlo **aquí** (y en `agents/skills/llm-docs/SKILL.md`).
 * No duplicar la lista en el host: sin el tag el custom element no hace upgrade.
 */
export declare const DOCS_KIT_TAGS: readonly ["iswc-button", "iswc-button-group", "iswc-copy-button", "iswc-dropdown", "iswc-dropdown-item", "iswc-checkbox", "iswc-input", "iswc-option", "iswc-select", "iswc-textarea", "iswc-file-input", "iswc-spinner", "iswc-tag", "iswc-theme-toggle", "iswc-palette-selector", "iswc-toast", "iswc-format-bytes", "iswc-format-date", "iswc-format-number", "iswc-relative-time", "iswc-callout", "iswc-details", "iswc-dialog", "iswc-divider", "iswc-drawer", "iswc-split-panel", "iswc-icon", "iswc-code", "iswc-md-render", "iswd-flowchart", "iswd-sequence-diagram", "iswd-er-diagram", "iswd-diagram-lightbox"];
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
 * - `ROUTES`: tag → módulo publicado (relativo a `dist/cdn/`, sin extensión). Es el mapa
 *   explícito: el build publica lo que dice aquí, y el guardián lo comprueba.
 */
export declare const DOCS_TAGS: readonly ["docs-method", "docs-path", "docs-json", "docs-doc", "docs-home", "docs-params", "docs-body", "docs-try", "docs-auth", "docs-export", "docs-doc-reload", "docs-doc-actions", "docs-layout", "docs-book", "docs-driver-switch", "docs-viewer"];
export declare const VIEW_TAGS: {
    readonly app: readonly ["docs-responses", "docs-operation", "docs-tag-group", "docs-info", "docs-server", "docs-nav", "docs-app"];
    readonly minidoc: readonly ["docs-minidoc-code", "docs-minidoc-view", "docs-minidoc"];
};
/** Alias del ecosistema: `APP_TAGS` son los componentes transversales de la app. */
export declare const APP_TAGS: readonly string[];
export type DocsTag = (typeof DOCS_TAGS)[number] | (typeof VIEW_TAGS)[keyof typeof VIEW_TAGS][number];
export type DocsView = keyof typeof VIEW_TAGS;
/**
 * DOMINIO de cada componente propio: la carpeta del FUENTE
 * (`src/js/components/docs/<dominio>/<tag>.ts`). El árbol del fuente se organiza por dominio; la
 * RUTA PÚBLICA no cambia (el build aplana las carpetas al publicar).
 */
export declare const DOMINIOS: Record<string, readonly string[]>;
/** Carpeta del fuente de cada componente (`tag` → dominio). */
export declare const SOURCE_FOLDERS: Record<string, string>;
/**
 * Ruta publicada de cada componente propio (relativa a `dist/cdn/`, SIN extensión).
 *
 * Todos los componentes —transversales y de vista— viven bajo `src/js/components/docs/`
 * (la regla del autor: en `view/` solo hay vistas, nunca componentes). El mapa es
 * explícito para que una ruta publicada nunca se deduzca de una fórmula.
 */
export declare const ROUTES: Record<string, string>;
/** Carpeta publicada (relativa a `dist/cdn/`) de un componente propio; `null` si no es nuestro. */
export declare function componentRoute(tag: string): string | null;
/** Todos los tags propios: transversales + los de cada vista. */
export declare function tagsPropios(): string[];
/**
 * Las VIEWS que publica el visor (el contrato `iswc-plugin/v1`): cada vista es una página del repo
 * (`ruta`, relativa al repo) y el componente que la monta (`entrada`).
 *
 * Los tags de cada vista NO se escriben aquí: salen del cierre de imports del componente de entrada
 * (el build los calcula), porque una lista escrita a mano se desincroniza en silencio.
 */
export declare const VIEWS: {
    readonly app: {
        readonly title: "Visor app";
        readonly route: "view/app/index.html";
        readonly layout: "app";
        readonly entry: "docs-app";
    };
    readonly minidoc: {
        readonly title: "Visor minidoc";
        readonly route: "view/minidoc/index.html";
        readonly layout: "minidoc";
        readonly entry: "docs-minidoc";
    };
};
/** Los LAYOUTS (armazones) de cada driver: los tags con los que se monta la vista. */
export declare const LAYOUTS: {
    readonly app: {
        readonly title: "Visor app";
        readonly tags: readonly ["docs-app", "docs-nav"];
    };
    readonly minidoc: {
        readonly title: "Visor minidoc";
        readonly tags: readonly ["docs-minidoc", "docs-minidoc-view", "docs-layout"];
    };
};
/** Las ROUTES públicas que abre el visor (el gateway enruta por ruta): ruta → vista. */
export declare const PUBLIC_ROUTES: {
    readonly '/docs': "app";
    readonly '/docs/minidoc': "minidoc";
};
/**
 * @deprecated Renombrado a `DocsView` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */ export type DocsVista = DocsView;
/**
 * @deprecated Renombrado a `ROUTES` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */ export declare const RUTAS: Record<string, string>;
/**
 * @deprecated Renombrado a `VIEWS` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */ export declare const VISTAS: {
    readonly app: {
        readonly title: "Visor app";
        readonly route: "view/app/index.html";
        readonly layout: "app";
        readonly entry: "docs-app";
    };
    readonly minidoc: {
        readonly title: "Visor minidoc";
        readonly route: "view/minidoc/index.html";
        readonly layout: "minidoc";
        readonly entry: "docs-minidoc";
    };
};
/**
 * @deprecated Renombrado a `PUBLIC_ROUTES` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */ export declare const RUTAS_PUBLICAS: {
    readonly '/docs': "app";
    readonly '/docs/minidoc': "minidoc";
};
/**
 * @deprecated Renombrado a `SOURCE_FOLDERS` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */ export declare const CARPETAS_FUENTE: Record<string, string>;
/**
 * @deprecated Renombrado a `componentRoute` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */ export declare const rutaComponente: typeof componentRoute;
