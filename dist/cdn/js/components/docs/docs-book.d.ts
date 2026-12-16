/**
 * <docs-book> — el visor de documentación en markdown.
 *
 * Es el dueño de la lectura: el índice de hojas a la izquierda, la hoja en el
 * centro y el índice de la hoja a la derecha. El armazón de tres zonas es
 * <docs-layout> (de este mismo plugin) y el markdown lo pinta <iswc-md-render>
 * del kit; aquí solo se decide qué se ve, cómo se navega y qué se recuerda.
 *
 *   <docs-book brand="DER" main="README.md">
 *     <script type="application/json">
 *       ["README.md", "010-General/010-Arquitectura.md"]
 *     </script>
 *   </docs-book>
 *
 * La lista de hojas es un <script type="application/json"> hijo: cada hoja es
 * su ruta relativa a la carpeta del visor. El visor pide cada markdown, lo
 * traduce (wikilinks [[hoja]], embeds ![[adjunto]] y enlaces relativos) y lo
 * pinta con el render del kit.
 *
 * El estado vive en `?s=` (base64url, el mismo saco que usa el resto del
 * ecosistema): `p` es la hoja y `a` el ancla. Navegar es `pushState`; el botón
 * atrás del navegador devuelve al visor porque `subscribeUrlState` es el único
 * que escucha `popstate`.
 *
 * Atributos: `brand` (lo que se ve en la cabecera), `main` (hoja inicial),
 * `base` (carpeta donde están las hojas; por defecto, la de la página),
 * `adjuntos` (mapa `prefijo:carpeta` para los embeds: `er:999-Adjuntos`).
 *
 * Eventos: `docs-book-page` con { ruta, titulo } al abrir una hoja.
 */
import './docs-layout.js';
declare class DocsBook extends HTMLElement {
    #private;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Rutas de las hojas, en orden de lectura. */
    get hojas(): string[];
    /** Ruta de la hoja abierta. */
    get actual(): string;
    /** Abre una hoja del libro. `push` decide si la navegación entra en el historial. */
    abrir(ruta: string, opciones?: {
        push?: boolean;
        ancla?: string;
    }): Promise<void>;
    /** Pone el cursor en el buscador del índice. */
    enfocarBusqueda(): void;
}
export { DocsBook };
