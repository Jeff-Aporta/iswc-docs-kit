/**
 * page-boot.ts — el arranque de las páginas del repo (documentación, fichas y vistas).
 *
 * Una página de aquí solo necesita `<script type="module" src="…/dist/cdn/js/page-boot.js">`: trae el cargador del kit,
 * las paletas, los plugins que la página declara (`data-iswc-plugin`) y las etiquetas que usan los `docs-*`.
 */
import { DOCS_KIT_TAGS } from './kit-tags.js';

/** Lo que este arranque usa del cargador del kit. */
type KitLoader = { loadPageStyles(names: string[]): Promise<unknown>; cargarDeclarativos(): Promise<unknown>; load(...tags: string[]): Promise<unknown>; observar(): Promise<unknown> | unknown };

const LOADER = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@138f216ce3079b78a85dbf301aca584deeebc341/dist/cdn/core/loader.min.mjs';
const { iswcLoader } = (await import(LOADER)) as { iswcLoader: KitLoader };
await Promise.all([iswcLoader.loadPageStyles(['iswc-palettes-default']), iswcLoader.cargarDeclarativos()]);
await iswcLoader.load(...DOCS_KIT_TAGS);
await iswcLoader.observar();
