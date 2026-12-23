/**
 * figura.ts — el bloque ```iswc-figura de un markdown: un diagrama como SVG estático.
 *
 * El bloque lleva `{ "tipo": "iswc-er", "src": "<ruta>/<id>.json", "alt": "…" }`.
 * Junto al JSON viven `<id>.svg` y `<id>.png`. Se pinta un `<img>` perezoso con el
 * tamaño reservado y una barra con tres enlaces que abren en pestaña nueva: SVG, PNG
 * e Interactivo (el visor por URL del data-kit con `?kind` y `src` absoluto).
 * Es puro (texto a texto) para poder probarlo sin navegador.
 */
export declare const KINDS_FIGURA: readonly string[];
export declare const VISOR_FIGURA = "https://jeff-aporta.github.io/iswc-data-kit/dist/cdn/view/demo/estudio/view.html";
/** `iswc-er`, `iswd-er-diagram`, `er-diagram` o `er` → `er`; desconocido → ''. */
export declare function kindDeTipo(tipo: unknown): string;
export type RutasFigura = {
    rel: string;
    abs: string;
};
export type ResolverFigura = (src: string) => RutasFigura;
/** Convierte el cuerpo JSON de un bloque en el HTML de la figura; un bloque roto da un aviso legible. */
export declare function figuraHtml(cuerpo: string, resolver: ResolverFigura, visor?: string): string;
/** Si la parte es un bloque ```iswc-figura devuelve su HTML; si no, la deja igual. */
export declare function traducirFigura(parte: string, resolver: ResolverFigura, visor?: string): string;
/**
 * Los bloques de pestañas del markdown (`---` … `---` con al menos dos fences iswc-figura dentro) pasan a un
 * `<iswc-tab-group>`; la etiqueta de cada pestaña es el `tab` de su figura (sin él, «Diagrama N»).
 * Todo lo que no sea una figura dentro del par de `---` lo deja como estaba.
 */
export declare function traducirTabsFigura(md: string, resolver: ResolverFigura, visor?: string): string;
