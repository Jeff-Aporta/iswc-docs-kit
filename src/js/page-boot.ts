/**
 * page-boot.ts — el arranque de las páginas del repo (documentación, fichas y vistas).
 *
 * Una página de aquí solo necesita `<script type="module" src="…/dist/cdn/js/page-boot.js">`: trae el cargador del kit,
 * las paletas, los plugins que la página declara (`data-iswc-plugin`) y las etiquetas que usan los `docs-*`.
 */
import { DOCS_KIT_TAGS } from './kit-tags.js';

/** Lo que este arranque usa del cargador del kit. */
interface KitLoader {
  loadPageStyles(names: string[]): Promise<unknown>;
  cargarDeclarativos(): Promise<unknown>;
  load(...tags: string[]): Promise<unknown>;
  observar(): Promise<unknown> | unknown;
}

const LOADER = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@05eda8e3f00f94c94798c449da2f6b82c59a2c6b/dist/cdn/core/loader.min.mjs';
const { iswcLoader } = (await import(LOADER)) as { iswcLoader: KitLoader };
await Promise.all([iswcLoader.loadPageStyles(['iswc-palettes-default']), iswcLoader.cargarDeclarativos()]);
await iswcLoader.load(...DOCS_KIT_TAGS);
await iswcLoader.observar();
