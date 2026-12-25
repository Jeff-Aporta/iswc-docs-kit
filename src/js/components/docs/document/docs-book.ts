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
 * `color` es la variante estándar del kit: `brand` (por defecto) · `neutral` ·
 * `success` · `warning` · `danger` · `info` · `error`. La paleta activa
 * (`data-palette` en <html>) es la que da el color al `brand`; la variante
 * solo decide qué familia se usa. El visor no pinta colores literales: los
 * pide a los tokens del kit.
 *
 * Eventos: `docs-book-page` con { ruta, titulo } al abrir una hoja.
 */

import { adoptCss, precargarCss, define, html, emitir } from '../../../base/component.js';
import { readSState, writeSState } from '../../../core/config/search-state.js';
import { subscribeUrlState } from '../../../core/config/url-state.js';
import '../shell/docs-layout.js';
import { traducirFigura, traducirTabsFigura, type RutasFigura } from './figura.js';

/** Hoja abierta: `p`. */
const PARAM_HOJA = 'p';
/** Ancla dentro de la hoja: `a`. */
const PARAM_ANCLA = 'a';

type Hoja = { /** Ruta de la hoja relativa a la carpeta base. */ ruta: string; /** Título legible (del frontmatter cuando se abre, del nombre antes). */ titulo: string; /** Carpeta que agrupa la hoja en el índice (vacía si está en la raíz). */ grupo: string; /** Markdown completo, para la búsqueda por texto. */ texto: string; /** El texto normalizado para buscar (se calcula una vez, se invalida si cambia). */ norm?: string; /** Título y ruta normalizados: se calculan una vez y no se repiten por pulsación. */ cab?: string; }

type Seccion = { id: string; titulo: string; nivel: number; /** El encabezado en el DOM; null si todavía se está pintando la hoja. */ el: HTMLElement | null; }

/**
 * Un botón de resultado con sus dos textos.
 *
 * Los botones se reusan de una búsqueda a otra: en una pulsación no se crea
 * ni se tira ningún nodo, solo se cambia lo que pone.
 */
type BotonResultado = { boton: HTMLButtonElement; txt: HTMLElement; ruta: HTMLElement; }

/** El render del kit con el valor de la hoja y sus hooks de markdown. */
type RenderHoja = HTMLElement & { value: string; renderers?: { code?: (datos: { code?: string }) => string; codeblock?: (datos: { code?: string; lang?: string }, porDefecto: () => string) => string; } }

/** Cuánto se espera al render del kit (que llega por CDN) antes de seguir sin él. */
const ESPERA_RENDER_MS = 2000;
/** Cuánto se vigila el render para repintar el índice de la hoja si llega tarde. */
const VIGILANCIA_RENDER_MS = 15000;

/**
 * El comentario del código, derivado de la SUPERFICIE del bloque.
 *
 * El preset claro del editor (el del ui-kit) deja el comentario en un gris que no
 * llega a 4.5:1 sobre su propio fondo. Aquí el comentario y el meta salen del texto
 * del bloque mezclado con su fondo: los dos tokens del propio `<iswc-code>`, sin
 * colores fijos y sin CSS por paleta. La raíz del problema está en el ui-kit (ver el
 * informe del encargo); aquí solo se le pasa el tema que el componente acepta.
 */
const COLOR_COMENTARIO = 'color-mix(in srgb, var(--iswc-code-fg) 72%, var(--iswc-code-bg))';
/** El `theme-config` que el bloque de código recibe: solo cambia lo que no contrasta. */
const TEMA_CODIGO = `theme-config='{"comment":"${COLOR_COMENTARIO}","meta":"${COLOR_COMENTARIO}"}'`;

const sinAcentos = (t: string): string =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * Ancla de un encabezado: la MISMA regla que el nucleo (slugMd de md-lite),
 * porque los ids que se pintan en la hoja salen de ahi.
 */
function slugAncla(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

/** Escapa el texto que se pinta como HTML. */
function escapar(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Divide un markdown en partes con y sin bloques de código cercados. */
const PARTES_FENCE = /(```[\s\S]*?```)/g;

/**
 * Frontmatter simple: `clave: valor` y listas `[a, b]`.
 * Devuelve los metadatos y el cuerpo sin la cabecera.
 */
function frontmatter(texto: string): { meta: Record<string, string | string[]>; cuerpo: string } {
  const limpio = texto.replace(/^\uFEFF/, '');
  const m = limpio.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {}, cuerpo: limpio };
  const meta: Record<string, string | string[]> = {};
  for (const linea of (m[1] ?? '').split(/\r?\n/)) {
    const kv = linea.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const clave = kv[1] ?? '';
    const valor = (kv[2] ?? '').trim();
    if (!clave) continue;
    meta[clave] = valor.startsWith('[')
      ? valor.replace(/^\[|\]$/g, '').split(',').map((x) => x.trim()).filter(Boolean)
      : valor;
  }
  return { meta, cuerpo: limpio.slice(m[0].length) };
}

/** Ruta de `destino` (una URL) relativa a la carpeta `baseDir`. */
function rutaRelativa(baseDir: string, destino: string): string {
  const b = baseDir.split('/').filter(Boolean);
  const d = destino.split('/').filter(Boolean);
  let i = 0;
  while (i < b.length && i < d.length && b[i] === d[i]) i++;
  const arriba = b.length - i;
  const abajo = d.slice(i).join('/');
  return '../'.repeat(arriba) + abajo;
}

class DocsBook extends HTMLElement {
  #root: ShadowRoot;
  #hojas: Hoja[] = [];
  #porRuta = new Map<string, Hoja>();
  #embebidas = new Map<string, string>();
  #actual = '';
  #consulta = '';
  #secciones: Seccion[] = [];
  #seccionActiva = '';
  /** El observador que repinta el indice de la hoja si el render llega tarde. */
  #vigila: MutationObserver | null = null;
  #scroller: HTMLElement | null = null;
  #desuscribir: (() => void) | null = null;
  #peticion = 0;
  #pendienteScroll = false;
  #renderListo = false;
  /** Texto ya leído, por ruta (no se pide dos veces la misma hoja). */
  #textos = new Map<string, string>();
  /** Lecturas en curso, por ruta (dos peticiones a la vez se comparten). */
  #lecturas = new Map<string, Promise<string>>();
  /** El cuerpo de las hojas ya se pidió (la búsqueda no tiene que bajarlo). */
  #cuerpoCargado = false;
  /** Una bajada del cuerpo está en marcha. */
  #cuerpoCargando = false;
  /** La lista completa de hojas ya está pintada (no hay que rehacerla). */
  #listaPintada = false;
  /** Posición de cada sección dentro del contenedor que scrollea. */
  #offsets: number[] = [];
  /** Los nodos del índice completo: se construyen una vez y se mueven al pintar. */
  #indiceNodos: HTMLElement[] = [];
  /** Los nodos del índice por ruta, para refrescar el título al volver al índice. */
  #itemsIndice = new Map<string, { boton: HTMLElement; txt: HTMLElement }>();
  /** El índice completo ya está construido. */
  #indiceListo = false;
  /** Botones de resultado guardados para reusarlos. */
  #poolResultado: BotonResultado[] = [];
  /** Botones de resultado que están ahora en la lista. */
  #visiblesResultado: BotonResultado[] = [];
  /** La lista pintada de resultados: si no cambia, no se toca el DOM. */
  #firmaResultado = '';
  /** Puntuación por hoja para la consulta activa. */
  #puntos = new Map<string, number>();
  /** La consulta para la que vale la puntuación. */
  #consultaPuntos = '';
  /** Los términos de la consulta activa. */
  #terminos: string[] = [];
  /** Cuántos cuerpos se han bajado ya (para el progreso). */
  #cuerposLeidos = 0;
  /** Los encabezados de cada hoja, cacheados por ruta. */
  #encabezadosHoja = new Map<string, Array<{ id: string; titulo: string; nivel: number }>>();

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: 'open' });
  }

  /** El visor mira la variante para repintarla en el armazón. */
  static get observedAttributes(): string[] {
    return ['color', 'logo', 'icon'];
  }

  attributeChangedCallback(): void {
    this.#sincronizarColor();
    this.#pintarLogo();
  }

  connectedCallback(): void {
    this.#render();
    this.#escuchar();
    void this.#arrancar();
  }

  disconnectedCallback(): void {
    window.removeEventListener('resize', this.#alRedimensionar);
    this.#desuscribir?.();
    this.#desuscribir = null;
    this.#vigila?.disconnect();
    this.#vigila = null;
  }

  /* ── Contrato público ─────────────────────────────────────── */

  /** Rutas de las hojas, en orden de lectura. */
  get hojas(): string[] {
    return this.#hojas.map((h) => h.ruta);
  }

  /** Ruta de la hoja abierta. */
  get actual(): string {
    return this.#actual;
  }

  /** Abre una hoja del libro. `push` decide si la navegación entra en el historial. */
  async abrir(ruta: string, opciones: { push?: boolean; ancla?: string } = {}): Promise<void> {
    await this.#abrir(ruta, opciones);
  }

  /** Pone el cursor en el buscador del índice. */
  enfocarBusqueda(): void {
    const input = this.#root.querySelector<HTMLElement & { value: string; focus(): void }>('.buscar iswc-input');
    input?.focus();
    (input as { select?: () => void } | null)?.select?.();
  }

  /* ── Arranque ─────────────────────────────────────────────── */

  async #arrancar(): Promise<void> {
    this.#leerEmbebidas();
    this.#hojas = this.#leerLista();
    for (const hoja of this.#hojas) this.#porRuta.set(hoja.ruta, hoja);
    this.#pintarIndice();
    this.#desuscribir = subscribeUrlState(() => {
      void this.#desdeUrl();
    });
    await this.#asegurar(['iswc-md-render', 'iswc-split-panel', 'iswc-drawer', 'iswc-icon', 'iswc-button', 'iswc-input']);
    const estado = readSState();
    const ruta = this.#rutaInicial(typeof estado[PARAM_HOJA] === 'string' ? estado[PARAM_HOJA] : '');
    const ancla = typeof estado[PARAM_ANCLA] === 'string' ? estado[PARAM_ANCLA] : '';
    await this.#abrir(ruta, { push: false, ancla });
  }

  /** Lee la lista de hojas del <script type="application/json"> hijo. */
  #leerLista(): Hoja[] {
    const script = this.querySelector('script[type="application/json"]');
    let datos: unknown = [];
    if (script) {
      try {
        datos = JSON.parse(script.textContent || '[]');
      } catch {
        datos = [];
      }
    }
    const hojas: Hoja[] = [];
    if (Array.isArray(datos)) {
      for (const item of datos) {
        if (typeof item === 'string') {
          hojas.push(this.#hojaDe(item));
          continue;
        }
        if (!item || typeof item !== 'object') continue;
        const registro = item as { ruta?: unknown; titulo?: unknown };
        const ruta = typeof registro.ruta === 'string' ? registro.ruta : '';
        if (!ruta) continue;
        const hoja = this.#hojaDe(ruta);
        if (typeof registro.titulo === 'string' && registro.titulo.trim()) hoja.titulo = registro.titulo.trim();
        hojas.push(hoja);
      }
    }
    return this.#anadirEmbebidas(hojas);
  }

  /** Las hojas embebidas en la pagina se suman al indice, al final. */
  #anadirEmbebidas(hojas: Hoja[]): Hoja[] {
    for (const [ruta, texto] of this.#embebidas) {
      if (hojas.some((h) => h.ruta === ruta)) continue;
      const hoja = this.#hojaDe(ruta);
      hoja.texto = texto;
      hojas.push(hoja);
    }
    return hojas;
  }

  /** Hojas embebidas en la pagina: script type="text/markdown" con data-ruta. */
  #leerEmbebidas(): void {
    for (const script of Array.from(this.querySelectorAll('script[type="text/markdown"]'))) {
      const ruta = (script.getAttribute('data-ruta') ?? '').trim();
      if (!ruta) continue;
      this.#embebidas.set(ruta, script.textContent ?? '');
    }
  }

  #hojaDe(ruta: string): Hoja {
    return { ruta, titulo: this.#legible(ruta), grupo: this.#grupoDe(ruta), texto: '' };
  }

  /** Nombre legible de una hoja: sin extensión ni número de orden. */
  #legible(ruta: string): string {
    const nombre = (ruta.includes('/') ? ruta.slice(ruta.lastIndexOf('/') + 1) : ruta).replace(/\.md$/i, '');
    if (/^readme$/i.test(nombre)) return 'Inicio';
    return nombre.replace(/^\d+-/, '').replace(/-/g, ' ');
  }

  /** Carpeta que agrupa la hoja, sin su número de orden. */
  #grupoDe(ruta: string): string {
    if (!ruta.includes('/')) return '';
    const carpeta = ruta.slice(0, ruta.lastIndexOf('/'));
    return carpeta.split('/').map((p) => p.replace(/^\d+-/, '').replace(/-/g, ' ')).join(' / ');
  }

  /** La hoja inicial: la que pide la URL, la del atributo `main` o la primera. */
  #rutaInicial(candidata: string): string {
    if (candidata && this.#porRuta.has(candidata)) return candidata;
    const main = (this.getAttribute('main') ?? '').trim();
    if (main && this.#porRuta.has(main)) return main;
    return this.#hojas[0]?.ruta ?? '';
  }

  /* ── Datos ────────────────────────────────────────────────── */

  #base(): URL {
    const atributo = (this.getAttribute('base') ?? '').trim();
    return new URL(atributo || '.', location.href);
  }

  /** La carpeta de la pagina: las rutas que se pintan son relativas a ella. */
  #dirPagina(): URL {
    return new URL('.', location.href);
  }

  /** Mapa de prefijos de adjunto: `er:999-Adjuntos` → los embeds `er/...` viven en esa carpeta. */
  #mapaAdjuntos(): Map<string, string> {
    const mapa = new Map<string, string>();
    const crudo = (this.getAttribute('adjuntos') ?? '').trim();
    if (!crudo) return mapa;
    for (const par of crudo.split(',')) {
      const [prefijo, carpeta] = par.split(':').map((x) => x.trim());
      if (prefijo && carpeta) mapa.set(prefijo, carpeta);
    }
    return mapa;
  }

  async #leerTexto(ruta: string): Promise<string> {
    const embebida = this.#embebidas.get(ruta);
    if (embebida !== undefined) return embebida;
    const guardado = this.#textos.get(ruta);
    if (guardado !== undefined) return guardado;
    const enCurso = this.#lecturas.get(ruta);
    if (enCurso) return enCurso;
    const base = this.#base();
    const lectura = (async (): Promise<string> => {
      try {
        const respuesta = await fetch(new URL(ruta, base));
        if (!respuesta.ok) return '';
        return await respuesta.text();
      } catch {
        return '';
      }
    })();
    this.#lecturas.set(ruta, lectura);
    const texto = await lectura;
    this.#lecturas.delete(ruta);
    this.#textos.set(ruta, texto);
    return texto;
  }

  /**
   * Carga el texto de las demás hojas para que la busca alcance el cuerpo.
   *
   * El cuerpo se normaliza al llegar, hoja a hoja: normalizar las setenta de
   * golpe (528 KB) en un solo paso congela el hilo principal justo cuando el
   * usuario está escribiendo. Cada hoja que llega repunta solo, así que los
   * resultados se van afinando mientras se baja el resto.
   */
  async #cargarCuerpo(): Promise<void> {
    if (this.#cuerpoCargado || this.#cuerpoCargando) return;
    this.#cuerpoCargando = true;
    const cola = this.#hojas.filter((h) => !h.texto);
    this.#cuerposLeidos = this.#hojas.length - cola.length;
    this.#pintarEstadoBusqueda();
    const uno = async (): Promise<void> => {
      while (cola.length) {
        const hoja = cola.shift();
        if (!hoja) return;
        hoja.texto = await this.#leerTexto(hoja.ruta);
        hoja.norm = sinAcentos(hoja.texto);
        this.#cuerposLeidos++;
        this.#anotarCuerpo(hoja);
      }
    };
    await Promise.all([uno(), uno(), uno(), uno()]);
    this.#cuerpoCargado = true;
    this.#cuerpoCargando = false;
    this.#anotarCuerpo();
  }

  /** Una hoja más con su cuerpo: repunta esa hoja y avisa del progreso. */
  #anotarCuerpo(hoja?: Hoja): void {
    if (hoja) {
      this.#repuntar(hoja);
      if (this.#consultaPuntos) this.#pintarResultado(this.#resultados(this.#consultaPuntos));
    }
    this.#pintarEstadoBusqueda();
  }

  /** Vuelve a puntuar una hoja: cambió su título o llegó su cuerpo. */
  #repuntar(hoja: Hoja): void {
    if (!this.#consultaPuntos) return;
    const puntos = this.#puntuar(hoja, this.#terminos);
    if (puntos >= 0) this.#puntos.set(hoja.ruta, puntos);
    else this.#puntos.delete(hoja.ruta);
  }

  /* ── Abrir una hoja ───────────────────────────────────────── */

  async #abrir(ruta: string, opciones: { push?: boolean; ancla?: string } = {}): Promise<void> {
    const hoja = this.#porRuta.get(ruta) ?? this.#porRuta.get(this.#rutaInicial(''));
    if (!hoja) return;
    const token = ++this.#peticion;
    const texto = hoja.texto || (await this.#leerTexto(hoja.ruta));
    hoja.texto = texto;
    if (token !== this.#peticion) return;
    this.#actual = hoja.ruta;
    const { meta, cuerpo } = frontmatter(texto);
    const titulo = String(meta.Titulo ?? meta.title ?? hoja.titulo);
    if (hoja.titulo !== titulo) {
      hoja.titulo = titulo;
      // El título pesa en la búsqueda: la cabecera normalizada ya no vale.
      hoja.cab = undefined;
      this.#repuntar(hoja);
    }
    const md = this.#traducir(cuerpo, hoja.ruta);
    await this.#asegurar(['iswc-md-render']);
    if (md.includes('<iswc-tab-group')) await this.#asegurar(['iswc-tab-group', 'iswc-tab', 'iswc-tab-panel']);
    const render = this.#root.querySelector('iswc-md-render') as RenderHoja | null;
    if (render) {
      this.#prepararRender(render);
      render.value = md;
    }
    this.#pintarCabecera(titulo);
    this.#pintarIndiceSiFalta();
    await this.#esperarSecciones();
    this.#offsets = [];
    this.#conectarScroller();
    this.#pintarSecciones();
    this.#pintarPager();
    this.#escribirUrl({ [PARAM_HOJA]: hoja.ruta, [PARAM_ANCLA]: undefined }, opciones.push !== false);
    emitir(this, 'docs-book-page', { ruta: hoja.ruta, titulo });
    if (opciones.ancla) this.#irA(opciones.ancla, false);
    else this.#alPrincipio();
  }

  /** Vuelve a pintar la hoja que dice la URL (botón atrás del navegador). */
  async #desdeUrl(): Promise<void> {
    const estado = readSState();
    const ruta = typeof estado[PARAM_HOJA] === 'string' ? estado[PARAM_HOJA] : '';
    const ancla = typeof estado[PARAM_ANCLA] === 'string' ? estado[PARAM_ANCLA] : '';
    if (!ruta || ruta === this.#actual) {
      if (ancla) this.#irA(ancla, false);
      return;
    }
    await this.#abrir(ruta, { push: false, ancla });
  }

  /** Escribe el estado en `?s=` (navegar es push; corregir la vista es replace). */
  #escribirUrl(parche: Record<string, unknown>, push: boolean): void {
    const bolsa: Record<string, unknown> = { ...readSState(), ...parche };
    writeSState(bolsa, { push });
  }

  /* ── Traducción del markdown ──────────────────────────────── */

  #traducir(cuerpo: string, ruta: string): string {
    const resolver = (src: string): RutasFigura => this.#resolverFigura(src, ruta);
    const partes = traducirTabsFigura(cuerpo, resolver).split(PARTES_FENCE);
    return partes
      .map((parte, i) => (i % 2 === 1 ? traducirFigura(parte, resolver) : this.#traducirTexto(parte, ruta)))
      .join('');
  }

  /** La ruta del .json de una figura: relativa a la página (para el SVG y el PNG) y absoluta (para el visor). */
  #resolverFigura(src: string, ruta: string): RutasFigura {
    const base = this.#base();
    const url = new URL(src, new URL(ruta, base));
    return { rel: rutaRelativa(this.#dirPagina().pathname, url.pathname), abs: url.href };
  }

  #traducirTexto(texto: string, ruta: string): string {
    const base = this.#base();
    const conEnlaces = this.#reescribirEnlaces(texto, ruta, base);
    const conEmbeds = this.#traducirEmbeds(conEnlaces, ruta, base);
    return this.#traducirWikilinks(conEmbeds, ruta, base);
  }

  /** Los enlaces relativos de la hoja pasan a ser relativos a la página que la pinta. */
  #reescribirEnlaces(texto: string, ruta: string, base: URL): string {
    const enHoja = new URL(ruta, base);
    return texto.replace(/\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (m, destino: string) => {
      if (!destino) return m;
      if (/^[a-z][a-z0-9+.-]*:/i.test(destino) || destino.startsWith('/') || destino.startsWith('#')) return m;
      let url: URL;
      try {
        url = new URL(destino, enHoja);
      } catch {
        return m;
      }
      if (url.origin !== base.origin) return m;
      const rel = rutaRelativa(this.#dirPagina().pathname, url.pathname) + url.search + url.hash;
      return m.replace(destino, rel);
    });
  }

  /** `![[adjunto]]` → imagen, con la carpeta de adjuntos que diga el atributo. */
  #traducirEmbeds(texto: string, ruta: string, base: URL): string {
    return texto.replace(/!\[\[([^\]]+)\]\]/g, (m, dentro: string) => {
      const partes = dentro.split('|').map((x) => x.trim());
      const destino = partes[0] ?? '';
      const alt = partes[1] ?? '';
      const adjunto = this.#adjuntoDe(destino, ruta, base);
      if (!adjunto) return m;
      const etiqueta = alt || destino.split('/').pop() || destino;
      return '![' + etiqueta + '](' + adjunto + ')';
    });
  }

  /** `[[hoja]]` → enlace a otra hoja del libro (con ancla si la trae). */
  #traducirWikilinks(texto: string, ruta: string, base: URL): string {
    return texto.replace(/\[\[([^\]]+)\]\]/g, (m, dentro: string) => {
      const partes = dentro.split('|').map((x) => x.trim());
      const destino = partes[0] ?? '';
      const etiqueta = partes[1] ?? '';
      const trozos = destino.split('#');
      const hoja = trozos[0] ?? '';
      const ancla = slugAncla(trozos[1] ?? '');
      const hallada = this.#rutaDeHoja(hoja);
      // Sin hoja en el libro queda su texto: dejar `[[a|b]]` crudo metía un `|` que, dentro de
      // una tabla, partía la celda y creaba una tercera columna fantasma.
      if (!hallada) return etiqueta || destino;
      const url = rutaRelativa(this.#dirPagina().pathname, new URL(hallada, base).pathname) + (ancla ? '#' + ancla : '');
      const textoEnlace = etiqueta || hoja.split('/').pop() || hoja;
      return '[' + textoEnlace + '](' + url + ')';
    });
  }

  /** Dónde vive un adjunto: el mapa del atributo `adjuntos` o la carpeta de la hoja. */
  #adjuntoDe(destino: string, ruta: string, base: URL): string {
    const d = destino.trim().replace(/^\.\//, '');
    if (!d) return '';
    const partes = d.split('/');
    const cabeza = partes[0] ?? '';
    const carpeta = this.#mapaAdjuntos().get(cabeza);
    if (carpeta) {
      const dentro = [carpeta, ...partes.slice(1)].join('/');
      return rutaRelativa(this.#dirPagina().pathname, new URL(dentro, base).pathname);
    }
    const dir = ruta.includes('/') ? ruta.slice(0, ruta.lastIndexOf('/')) : '';
    const completa = dir ? dir + '/' + d : d;
    return rutaRelativa(this.#dirPagina().pathname, new URL(completa, base).pathname);
  }

  /** La hoja del libro que corresponde a un nombre (con o sin carpeta y extensión). */
  #rutaDeHoja(nombre: string): string {
    const limpio = nombre.replace(/\.md$/i, '').trim();
    if (!limpio) return '';
    if (limpio.includes('/')) {
      if (this.#porRuta.has(limpio)) return limpio;
      if (this.#porRuta.has(limpio + '.md')) return limpio + '.md';
    }
    for (const hoja of this.#hojas) {
      const base = (hoja.ruta.includes('/') ? hoja.ruta.slice(hoja.ruta.lastIndexOf('/') + 1) : hoja.ruta).replace(/\.md$/i, '');
      if (base.toLowerCase() === limpio.toLowerCase()) return hoja.ruta;
    }
    return '';
  }

  /* ── Pintado ──────────────────────────────────────────────── */

  #render(): void {
    this.#root.replaceChildren();
    this.#root.append(html`
      <docs-layout class="armazon">
        <div slot="cabecera" class="cabecera">
          <span class="logo" part="logo" aria-hidden="true"><slot name="logo"><img class="logo-img" alt="" hidden><iswc-icon class="logo-icono"></iswc-icon></slot></span>
          <span class="marca" part="marca"></span>
          <span class="separador" aria-hidden="true"></span>
          <span class="titulo"></span>
          <span class="hueco"></span>
          <slot name="cabecera"></slot>
        </div>
        <nav slot="inicio" class="lateral inicio" aria-label="Índice de la documentación">
          <div class="buscar">
            <iswc-input type="search" size="sm" autocomplete="off" placeholder="Buscar…" aria-label="Buscar en la documentación"></iswc-input>
          </div>
          <p class="resumen" hidden></p>
          <nav class="lista" aria-label="Hojas"></nav>
        </nav>
        <main slot="centro" class="centro">
          <iswc-md-render class="hoja" readonly></iswc-md-render>
          <div class="pie"></div>
        </main>
        <aside slot="fin" class="lateral fin" aria-label="Índice de la hoja">
          <p class="rotulo">En esta hoja</p>
          <nav class="toc" aria-label="Secciones de la hoja"></nav>
        </aside>
      </docs-layout>
    `);
    adoptCss(this.#root, import.meta.url, 'docs-book');
    this.#sincronizarColor();
  }

  /**
   * Manda la variante al armazón.
   *
   * <docs-layout> vive en OTRO shadow root: no ve los atributos del host, así
   * que el color hay que pasarlo a mano. Sin esto, el armazón se quedaría en
   * la variante por defecto (brand) mientras el visor eligiese otra.
   */
  #sincronizarColor(): void {
    const layout = this.#root.querySelector('docs-layout');
    if (!layout) return;
    const color = (this.getAttribute('color') ?? '').trim();
    if (color) layout.setAttribute('color', color);
    else layout.removeAttribute('color');
  }

  /**
   * El logo de la cabecera: toda app tiene identidad, así que SIEMPRE hay uno.
   * `logo` (URL de una imagen) gana; sin él, `icon` (un nombre de Iconify,
   * p. ej. `mdi:database`) pintado con el color de la variante; sin ninguno,
   * un libro de Iconify. Un hijo con slot="logo" reemplaza todo.
   */
  #pintarLogo(): void {
    const img = this.#root.querySelector<HTMLImageElement>('.logo-img');
    const icono = this.#root.querySelector<HTMLElement>('.logo-icono');
    const url = (this.getAttribute('logo') ?? '').trim();
    if (img) {
      img.hidden = !url;
      if (url && img.getAttribute('src') !== url) img.src = url;
    }
    if (icono) {
      icono.hidden = Boolean(url);
      icono.setAttribute('icon', (this.getAttribute('icon') ?? '').trim() || 'mdi:book-open-page-variant');
    }
  }

  #pintarCabecera(titulo: string): void {
    const marca = this.#root.querySelector('.marca');
    const hueco = this.#root.querySelector('.titulo');
    const brand = (this.getAttribute('brand') ?? '').trim();
    // El titulo de la hoja puede venir con la marca adelante ("DER · Punto de entrada").
    // En la cabecera la marca ya esta, asi que no se repite.
    const limpio = brand && titulo.toLowerCase().startsWith(brand.toLowerCase())
      ? titulo.slice(brand.length).replace(/^[\s·:—-]+/, '')
      : titulo;
    if (marca) marca.textContent = brand;
    this.#pintarLogo();
    if (hueco) hueco.textContent = limpio;
    document.title = brand
      ? brand + ' · ' + (limpio || 'Documentación')
      : (limpio || 'Documentación');
  }

  #pintarIndice(): void {
    const lista = this.#root.querySelector('.lista');
    if (!lista) return;
    const q = sinAcentos(this.#consulta.trim());
    if (q.length >= 2) {
      this.#pintarResultado(this.#resultados(q));
      this.#listaPintada = false;
      this.#pintarEstadoBusqueda();
      return;
    }
    if (!this.#indiceListo) this.#construirIndice();
    // El título de una hoja cambia cuando se abre (frontmatter): el índice lo refleja.
    for (const hoja of this.#hojas) {
      const item = this.#itemsIndice.get(hoja.ruta);
      if (item) item.txt.textContent = hoja.titulo;
    }
    this.#devolverResultadoAlPool();
    lista.replaceChildren(...this.#indiceNodos);
    this.#firmaResultado = '';
    this.#listaPintada = true;
    this.#pintarEstadoBusqueda();
    this.#marcarActual();
  }

  /**
   * Construye el índice completo una sola vez.
   *
   * Los nodos se quedan guardados: al volver del buscador al índice solo se
   * mueven al DOM, no se vuelven a crear setenta botones.
   */
  #construirIndice(): void {
    this.#indiceListo = true;
    this.#itemsIndice.clear();
    const grupos = new Map<string, Hoja[]>();
    for (const hoja of this.#hojas) {
      const delGrupo = grupos.get(hoja.grupo) ?? [];
      delGrupo.push(hoja);
      grupos.set(hoja.grupo, delGrupo);
    }
    const bloques: HTMLElement[] = [];
    for (const [grupo, hojas] of grupos) {
      const items = hojas.map((hoja) => this.#itemHoja(hoja));
      if (!grupo) {
        bloques.push(...items);
        continue;
      }
      // El grupo es plano (autor, 16-dic-2026): un título y sus hojas, sin acordeón. Así el panel
      // izquierdo es el mismo de los demos y todo el índice se ve de un vistazo.
      const details = document.createElement('div');
      details.className = 'grupo';
      details.setAttribute('role', 'group');
      details.setAttribute('aria-label', grupo);
      const summary = document.createElement('p');
      summary.className = 'resumen-grupo';
      summary.textContent = grupo;
      const cuenta = document.createElement('span');
      cuenta.className = 'cuenta';
      cuenta.textContent = String(hojas.length);
      summary.append(cuenta);
      details.append(summary, ...items);
      bloques.push(details);
    }
    this.#indiceNodos = bloques;
  }

  /**
   * Pinta los resultados reusando los botones.
   *
   * En una pulsación no se crea ningún nodo: se taken los que ya hay, se
   * cambian su ruta y sus textos, y solo se toca el DOM si el conjunto ha
   * cambiado de verdad.
   */
  #pintarResultado(resultados: Array<{ hoja: Hoja; puntos: number }>): void {
    const lista = this.#root.querySelector('.lista');
    if (!lista) return;
    while (this.#visiblesResultado.length > resultados.length) {
      const item = this.#visiblesResultado.pop();
      if (!item) break;
      item.boton.remove();
      this.#poolResultado.push(item);
    }
    while (this.#visiblesResultado.length < resultados.length) {
      this.#visiblesResultado.push(this.#poolResultado.pop() ?? this.#botonResultado());
    }
    for (let i = 0; i < resultados.length; i++) {
      const item = this.#visiblesResultado[i];
      const resultado = resultados[i];
      if (!item || !resultado) continue;
      item.boton.dataset.ruta = resultado.hoja.ruta;
      item.txt.textContent = resultado.hoja.titulo;
      item.ruta.textContent = resultado.hoja.ruta;
    }
    const firma = resultados.map((r) => r.hoja.ruta).join('\u0000');
    if (firma === this.#firmaResultado) return;
    lista.replaceChildren(...this.#visiblesResultado.map((b) => b.boton));
    this.#firmaResultado = firma;
  }

  /** Un botón de resultado nuevo (solo se crean hasta llenar el pool). */
  #botonResultado(): BotonResultado {
    const boton = document.createElement('button');
    boton.className = 'resultado';
    boton.type = 'button';
    const txt = document.createElement('span');
    txt.className = 'txt';
    const ruta = document.createElement('span');
    ruta.className = 'ruta';
    boton.append(txt, ruta);
    return { boton, txt, ruta };
  }

  /** Los botones de resultado vuelven al pool cuando se pinta el índice. */
  #devolverResultadoAlPool(): void {
    for (const item of this.#visiblesResultado) {
      item.boton.remove();
      this.#poolResultado.push(item);
    }
    this.#visiblesResultado = [];
  }

  /**
   * Repinta la lista solo cuando hace falta.
   *
   * Al abrir una hoja solo cambia cual esta marcada: rehacer los 70 botones
   * del indice en cada apertura es trabajo tirado.
   */
  #pintarIndiceSiFalta(): void {
    if (this.#listaPintada) this.#marcarActual();
    else this.#pintarIndice();
  }

  /**
   * El estado de la busqueda: hojas, modulos y si el cuerpo se esta bajando.
   *
   * El cuerpo de las hojas se pide al buscar, no al arrancar: son decenas de
   * hojas y bajarlas todas antes de que el usuario escriba retrasa el arranque
   * sin ganancia.
   */
  #pintarEstadoBusqueda(): void {
    const resumen = this.#root.querySelector<HTMLElement>('.resumen');
    if (!resumen) return;
    if (this.#consulta.trim().length >= 2) {
      resumen.hidden = false;
      resumen.textContent = this.#cuerpoCargando
        ? 'Buscando en el cuerpo de ' + this.#hojas.length + ' hojas... (' + this.#cuerposLeidos + '/' + this.#hojas.length + ')'
        : 'Resultados por titulo y cuerpo';
      return;
    }
    // Sin búsqueda no hay resumen (autor, 16-dic-2026): «70 hojas · 6 módulos» no le aporta al lector.
    resumen.hidden = true;
    resumen.textContent = '';
  }

  #itemHoja(hoja: Hoja): HTMLElement {
    const boton = document.createElement('button');
    boton.className = 'item';
    boton.type = 'button';
    boton.dataset.ruta = hoja.ruta;
    const txt = document.createElement('span');
    txt.className = 'txt';
    txt.textContent = hoja.titulo;
    boton.append(txt);
    this.#itemsIndice.set(hoja.ruta, { boton, txt });
    return boton;
  }

  /**
   * Resultados de la búsqueda: el título pesa más que el cuerpo.
   *
   * La consulta activa se puntúa una sola vez y se guarda: mientras bajan los
   * cuerpos solo se repunta la hoja que llega, no las setenta.
   */
  #resultados(q: string): Array<{ hoja: Hoja; puntos: number }> {
    const terminos = q.split(/\s+/).filter(Boolean);
    if (q !== this.#consultaPuntos) {
      this.#consultaPuntos = q;
      this.#terminos = terminos;
      this.#puntos.clear();
      for (const hoja of this.#hojas) {
        const puntos = this.#puntuar(hoja, terminos);
        if (puntos >= 0) this.#puntos.set(hoja.ruta, puntos);
      }
    }
    const salida: Array<{ hoja: Hoja; puntos: number }> = [];
    for (const [ruta, puntos] of this.#puntos) {
      const hoja = this.#porRuta.get(ruta);
      if (hoja) salida.push({ hoja, puntos });
    }
    salida.sort((a, b) => b.puntos - a.puntos);
    return salida.slice(0, 40);
  }

  /**
   * Puntos de una hoja para la consulta; -1 si no encaja.
   *
   * El cuerpo se recorre una vez por término: cuenta y busca en la misma
   * pasada, sin arrays intermedios.
   */
  #puntuar(hoja: Hoja, terminos: string[]): number {
    if (!terminos.length) return -1;
    const cabecera = this.#cabeceraDe(hoja);
    if (!hoja.texto) {
      // El cuerpo aun no se ha pedido: solo cuenta el titulo.
      if (!terminos.every((t) => cabecera.includes(t))) return -1;
      return terminos.length * 10;
    }
    if (hoja.norm === undefined) hoja.norm = sinAcentos(hoja.texto);
    const cuerpo = hoja.norm;
    let puntos = 0;
    for (const t of terminos) {
      const enCabecera = cabecera.includes(t);
      const apariciones = this.#contar(cuerpo, t);
      if (!enCabecera && !apariciones) return -1;
      if (enCabecera) puntos += 10;
      puntos += apariciones;
    }
    return puntos;
  }

  /** Título y ruta normalizados: se calculan una vez por hoja. */
  #cabeceraDe(hoja: Hoja): string {
    if (hoja.cab === undefined) hoja.cab = sinAcentos(hoja.titulo + ' ' + hoja.ruta);
    return hoja.cab;
  }

  /** Cuenta apariciones de un termino sin crear arrays intermedios. */
  #contar(texto: string, termino: string): number {
    if (!termino) return 0;
    let total = 0;
    let desde = texto.indexOf(termino);
    while (desde !== -1) {
      total++;
      desde = texto.indexOf(termino, desde + termino.length);
    }
    return total;
  }

  #marcarActual(): void {
    for (const nodo of Array.from(this.#root.querySelectorAll<HTMLElement>('.lista [data-ruta]'))) {
      if (nodo.dataset.ruta === this.#actual) nodo.setAttribute('aria-current', 'page');
      else nodo.removeAttribute('aria-current');
    }
  }

  /**
   * Espera a que el markdown pintado tenga encabezados con id.
   *
   * El render del kit pinta de forma sincrona, asi que lo normal es que los
   * encabezados ya esten; si no, se espera la mutacion del shadow en vez de
   * dar vueltas a requestAnimationFrame a ciegas (40 frames son 600 ms).
   */
  async #esperarSecciones(): Promise<void> {
    if (this.#encabezados().length) return;
    const render = this.#root.querySelector('iswc-md-render');
    if (!render) return;
    // El tag puede llegar tarde (lo trae el loader por CDN): sin definir no hay
    // sombra y, sin sombra, no hay encabezados. Primero se espera al tag.
    if (!customElements.get('iswc-md-render')) {
      await Promise.race([
        customElements.whenDefined('iswc-md-render'),
        new Promise<void>((resolver) => setTimeout(resolver, ESPERA_RENDER_MS)),
      ]);
    }
    const raiz = render.shadowRoot;
    if (!raiz) return;
    await new Promise<void>((resolver) => {
      let terminado = false;
      let temporizador: ReturnType<typeof setTimeout> | undefined;
      const observador = new MutationObserver(() => {
        if (this.#encabezados().length) fin();
      });
      const fin = (): void => {
        if (terminado) return;
        terminado = true;
        observador.disconnect();
        if (temporizador !== undefined) clearTimeout(temporizador);
        resolver();
      };
      observador.observe(raiz, { childList: true, subtree: true });
      temporizador = setTimeout(fin, 2000);
      if (this.#encabezados().length) fin();
    });
  }

  /**
   * Repinta el indice de la hoja en cuanto los encabezados aparecen.
   *
   * Es la red que cubre la carrera: si el render se define o pinta mas tarde que
 * la apertura de la hoja, el indice se quedaba vacio para siempre. Aqui se vigila
 * la sombra del render (o se espera al tag, si todavia no existe) y se repinta
 * en cuanto hay encabezados.
   */
  #vigilarSecciones(): void {
    if (this.#vigila) return;
    const render = this.#root.querySelector('iswc-md-render');
    if (!render) return;
    const vigilar = (raiz: ShadowRoot): void => {
      /* Si los encabezados ya estan pintados, el observador no va a ver ninguna
         mutacion (la pintura fue antes): se repinta ahora mismo. */
      if (this.#encabezados().length) {
        this.#pintarSecciones();
        return;
      }
      let temporizador: ReturnType<typeof setTimeout> | undefined;
      const fin = (): void => {
        if (temporizador !== undefined) clearTimeout(temporizador);
        observador.disconnect();
        this.#vigila = null;
      };
      const observador = new MutationObserver(() => {
        if (!this.#encabezados().length) {
          /* El render sigue cambiando (el markdown entra por partes): la ventana de
             espera se rearma, para que un render lento no deje el indice vacio. */
          if (temporizador !== undefined) clearTimeout(temporizador);
          temporizador = setTimeout(fin, VIGILANCIA_RENDER_MS);
          return;
        }
        fin();
        this.#pintarSecciones();
      });
      observador.observe(raiz, { childList: true, subtree: true });
      this.#vigila = observador;
      temporizador = setTimeout(fin, VIGILANCIA_RENDER_MS);
    };
    if (render.shadowRoot) {
      vigilar(render.shadowRoot);
      return;
    }
    // El tag aun no esta definido: cuando lo este, el elemento sube y se pinta.
    void customElements.whenDefined('iswc-md-render').then(() => {
      if (this.#vigila) return;
      const raiz = render.shadowRoot;
      if (raiz) vigilar(raiz);
    });
  }

  #encabezados(): Seccion[] {
    const render = this.#root.querySelector('iswc-md-render');
    const raiz = render?.shadowRoot;
    if (!raiz) return [];
    const salida: Seccion[] = [];
    for (const el of Array.from(raiz.querySelectorAll<HTMLElement>('h2[id], h3[id], h4[id]'))) {
      salida.push({
        id: el.id,
        titulo: (el.textContent ?? '').trim(),
        nivel: Number(el.tagName.slice(1)),
        el,
      });
    }
    return salida;
  }

  #pintarSecciones(): void {
    const vivos = this.#encabezados();
    if (vivos.length) {
      this.#secciones = vivos;
      this.#encabezadosHoja.set(
        this.#actual,
        vivos.map((s) => ({ id: s.id, titulo: s.titulo, nivel: s.nivel })),
      );
    } else {
      // El render todavia no ha pintado: se usa lo que ya se sabia de la hoja.
      const cache = this.#encabezadosHoja.get(this.#actual) ?? [];
      this.#secciones = cache.map((s) => ({ id: s.id, titulo: s.titulo, nivel: s.nivel, el: null }));
    }
    const toc = this.#root.querySelector('.toc');
    if (!toc) return;
    if (!this.#secciones.length) {
      toc.replaceChildren();
      this.#vigilarSecciones();
      return;
    }
    toc.replaceChildren(
      ...this.#secciones.map((s) => {
        const enlace = document.createElement('a');
        enlace.className = 'seccion n' + String(s.nivel);
        enlace.href = '#' + s.id;
        enlace.dataset.ancla = s.id;
        enlace.textContent = s.titulo;
        return enlace;
      }),
    );
    this.#seccionActiva = '';
    this.#marcarActiva();
  }

  #pintarPager(): void {
    const pie = this.#root.querySelector('.pie');
    if (!pie) return;
    const indice = this.#hojas.findIndex((h) => h.ruta === this.#actual);
    const previa = indice > 0 ? this.#hojas[indice - 1] : undefined;
    const siguiente = indice >= 0 && indice < this.#hojas.length - 1 ? this.#hojas[indice + 1] : undefined;
    const boton = (hoja: Hoja | undefined, clase: string, rotulo: string): HTMLElement | null => {
      if (!hoja) return null;
      // Tarjeta de paso: el sentido arriba (pequeño, atenuado) y el título de la hoja abajo con el
      // color de la variante. Es un iswc-button del kit: el foco, el teclado y el ripple son suyos.
      const btn = document.createElement('iswc-button');
      btn.className = 'paso ' + clase;
      btn.setAttribute('variant', 'outlined');
      btn.setAttribute('color', (this.getAttribute('color') ?? '').trim() || 'brand');
      btn.dataset.ruta = hoja.ruta;
      btn.setAttribute('aria-label', rotulo + ': ' + hoja.titulo);
      const sentido = document.createElement('span');
      sentido.className = 'sentido';
      sentido.textContent = rotulo;
      const titulo = document.createElement('span');
      titulo.className = 'destino';
      titulo.textContent = hoja.titulo;
      btn.append(sentido, titulo);
      return btn;
    };
    const nodos: HTMLElement[] = [];
    const prev = boton(previa, 'previo', '← Anterior');
    const next = boton(siguiente, 'siguiente', 'Siguiente →');
    if (prev) nodos.push(prev);
    if (next) nodos.push(next);
    pie.replaceChildren(...nodos);
  }

  /* ── Scroll spy ───────────────────────────────────────────── */

  /** El contenedor que scrollea: el que envuelve al markdown dentro del armazón. */
  #buscarScroller(): HTMLElement | null {
    const render = this.#root.querySelector('iswc-md-render');
    if (!render) return null;
    let nodo: Element | null = render;
    const vistos = new Set<Element>();
    while (nodo && !vistos.has(nodo)) {
      vistos.add(nodo);
      if (this.#esScroller(nodo)) return nodo as HTMLElement;
      const padre: Element | null = nodo.parentElement;
      if (padre) {
        if (this.#esScroller(padre)) return padre as HTMLElement;
        // El padre puede estar proyectado en una ranura: su contenedor es quien scrollea.
        const ranura: HTMLSlotElement | null = padre.assignedSlot;
        if (ranura) {
          const contenedor: HTMLElement | null = ranura.parentElement;
          if (contenedor && this.#esScroller(contenedor)) return contenedor as HTMLElement;
          nodo = contenedor ?? ranura;
          continue;
        }
        nodo = padre;
        continue;
      }
      // Sin padre: vive en la raiz de un shadow; su ranura o su host siguen el camino.
      const ranura: HTMLSlotElement | null = (nodo as Element).assignedSlot;
      if (ranura) {
        const contenedor: HTMLElement | null = ranura.parentElement;
        if (contenedor && this.#esScroller(contenedor)) return contenedor as HTMLElement;
        nodo = contenedor ?? ranura;
        continue;
      }
      const raiz = nodo.getRootNode();
      nodo = raiz instanceof ShadowRoot ? raiz.host : null;
    }
    return null;
  }

  #esScroller(el: Element): boolean {
    const estilo = getComputedStyle(el);
    const vertical = estilo.overflowY === 'auto' || estilo.overflowY === 'scroll';
    return vertical && estilo.overflowX !== 'visible';
  }

  /** Marca la sección visible: la última que ya pasó la línea de lectura. */
  #marcarActiva(): void {
    const scroller = this.#scroller;
    if (!scroller || !this.#secciones.length) return;
    if (this.#offsets.length !== this.#secciones.length) this.#calcularOffsets();
    const arriba = scroller.scrollTop + 96;
    let activa = '';
    for (let i = 0; i < this.#secciones.length; i++) {
      const offset = this.#offsets[i];
      const seccion = this.#secciones[i];
      if (offset !== undefined && seccion && offset <= arriba) activa = seccion.id;
    }
    if (!activa) activa = this.#secciones[0]?.id ?? '';
    if (!activa || activa === this.#seccionActiva) return;
    this.#seccionActiva = activa;
    for (const enlace of Array.from(this.#root.querySelectorAll<HTMLElement>('.toc a'))) {
      if (enlace.dataset.ancla === activa) enlace.setAttribute('aria-current', 'location');
      else enlace.removeAttribute('aria-current');
    }
    this.#escribirUrl({ [PARAM_ANCLA]: activa }, false);
  }

  /**
   * Posicion de cada seccion dentro del contenedor que scrollea.
   *
   * Medir con getBoundingClientRect en cada frame obliga al navegador a
   * recalcular la disposicion: con una hoja larga son decenas de lecturas por
   * frame. Se mide una vez y se vuelve a medir cuando cambia la hoja.
   */
  #calcularOffsets(): void {
    const scroller = this.#scroller;
    if (!scroller || !this.#secciones.length) {
      this.#offsets = [];
      return;
    }
    const base = scroller.getBoundingClientRect().top - scroller.scrollTop;
    this.#offsets = this.#secciones.map((s) => (s.el ? s.el.getBoundingClientRect().top - base : Number.NaN));
  }

  #alRedimensionar = (): void => {
    if (this.#pendienteScroll) return;
    this.#pendienteScroll = true;
    const correr = (): void => {
      this.#pendienteScroll = false;
      this.#calcularOffsets();
      this.#marcarActiva();
    };
    // Sin rAF (entornos sin DOM, pruebas) se sigue con un temporizador.
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(correr);
    else setTimeout(correr, 16);
  };

  #alDesplazar = (): void => {
    if (this.#pendienteScroll) return;
    this.#pendienteScroll = true;
    requestAnimationFrame(() => {
      this.#pendienteScroll = false;
      this.#marcarActiva();
    });
  };

  /** Conecta el scroll spy al contenedor que scrollea (cambia al abrir hoja). */
  #conectarScroller(): void {
    const scroller = this.#buscarScroller();
    if (scroller === this.#scroller) {
      this.#marcarActiva();
      return;
    }
    if (this.#scroller) this.#scroller.removeEventListener('scroll', this.#alDesplazar);
    this.#scroller = scroller;
    if (scroller) scroller.addEventListener('scroll', this.#alDesplazar, { passive: true });
    this.#offsets = [];
    this.#marcarActiva();
  }

  /** La seccion con ese ancla; tolera el sufijo que el nucleo pone a los repetidos. */
  #buscarSeccion(id: string): Seccion | undefined {
    const exacta = this.#secciones.find((s) => s.id === id);
    if (exacta) return exacta;
    const base = id.replace(/-\d+$/, '');
    return this.#secciones.find((s) => s.id === base || s.id.replace(/-\d+$/, '') === base);
  }

  /** Lleva la hoja a una sección. */
  #irA(id: string, actualizarUrl = true): void {
    const seccion = this.#buscarSeccion(id);
    if (!seccion) return;
    const scroller = this.#scroller ?? this.#buscarScroller();
    if (seccion.el) {
      if (scroller) {
        const delta = seccion.el.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
        scroller.scrollTo({ top: scroller.scrollTop + delta - 12, behavior: 'smooth' });
      } else {
        seccion.el.scrollIntoView({ block: 'start' });
      }
    }
    this.#seccionActiva = id;
    for (const enlace of Array.from(this.#root.querySelectorAll<HTMLElement>('.toc a'))) {
      if (enlace.dataset.ancla === id) enlace.setAttribute('aria-current', 'location');
      else enlace.removeAttribute('aria-current');
    }
    if (actualizarUrl) this.#escribirUrl({ [PARAM_ANCLA]: id }, false);
  }

  #alPrincipio(): void {
    const scroller = this.#scroller ?? this.#buscarScroller();
    if (scroller) scroller.scrollTo({ top: 0 });
  }

  /* ── Eventos ──────────────────────────────────────────────── */

  #escuchar(): void {
    const input = this.#root.querySelector<HTMLElement & { value: string; focus(): void }>('.buscar iswc-input');
    input?.addEventListener('input', () => {
      this.#consulta = input.value;
      this.#pintarIndice();
      if (this.#consulta.trim().length >= 2) void this.#cargarCuerpo();
    });
    const lista = this.#root.querySelector('.lista');
    lista?.addEventListener('click', (ev) => {
      const nodo = ev.composedPath().find((n) => n instanceof HTMLElement && n.dataset.ruta !== undefined) as HTMLElement | undefined;
      if (!nodo) return;
      const ruta = nodo.dataset.ruta ?? '';
      if (ruta && ruta !== this.#actual) void this.#abrir(ruta, { push: true });
    });
    const toc = this.#root.querySelector('.toc');
    toc?.addEventListener('click', (ev) => {
      const nodo = ev.composedPath().find((n) => n instanceof HTMLElement && n.dataset.ancla !== undefined) as HTMLElement | undefined;
      if (!nodo) return;
      ev.preventDefault();
      this.#irA(nodo.dataset.ancla ?? '', true);
    });
    const pie = this.#root.querySelector('.pie');
    pie?.addEventListener('click', (ev) => {
      const nodo = ev.composedPath().find((n) => n instanceof HTMLElement && n.dataset.ruta !== undefined) as HTMLElement | undefined;
      if (!nodo) return;
      const ruta = nodo.dataset.ruta ?? '';
      if (ruta && ruta !== this.#actual) void this.#abrir(ruta, { push: true });
    });
    const render = this.#root.querySelector('iswc-md-render');
    render?.addEventListener(
      'click',
      (ev) => {
        const evento = ev as MouseEvent;
        if (evento.defaultPrevented || evento.button !== 0 || evento.ctrlKey || evento.metaKey) return;
        const enlace = evento.composedPath().find((n) => n instanceof HTMLAnchorElement) as HTMLAnchorElement | undefined;
        if (!enlace) return;
        const url = new URL(enlace.href, location.href);
        if (/\.(svg|png|jpe?g|gif|webp|avif|bmp|ico)$/i.test(url.pathname)) {
          evento.preventDefault();
          globalThis.open(url.href, '_blank', 'noopener');
          return;
        }
        if (!url.pathname.endsWith('.md')) return;
        const base = this.#base();
        if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
        const ruta = decodeURIComponent(url.pathname.slice(base.pathname.length));
        if (!this.#porRuta.has(ruta)) return;
        evento.preventDefault();
        void this.#abrir(ruta, { push: true, ancla: url.hash.slice(1) });
      },
      true,
    );
    window.addEventListener('resize', this.#alRedimensionar);
    this.addEventListener('keydown', (ev) => {
      const teclado = ev as KeyboardEvent;
      if (teclado.key === '/' && !teclado.ctrlKey && !teclado.metaKey) {
        const activo = this.#root.activeElement;
        if (activo) return;
        teclado.preventDefault();
        this.enfocarBusqueda();
        return;
      }
      if (teclado.key !== 'ArrowLeft' && teclado.key !== 'ArrowRight') return;
      const indice = this.#hojas.findIndex((h) => h.ruta === this.#actual);
      if (indice < 0) return;
      const destino = teclado.key === 'ArrowLeft' ? indice - 1 : indice + 1;
      const hoja = this.#hojas[destino];
      if (!hoja) return;
      teclado.preventDefault();
      void this.#abrir(hoja.ruta, { push: true });
    });
  }

  /**
   * El render del kit con el codigo inline como chip plano: el iswc-code en
   * modo inline es una caja que parte el interlineado del parrafo.
   *
   * El render puede no estar definido todavia (el loader lo trae por CDN): si no lo
   * esta, los hooks se aplican cuando llegue el tag (el re-render del kit los
   * recoge). El markdown, en cambio, va en el atributo: sobrevive al upgrade.
   */
  #prepararRender(render: RenderHoja): void {
    if (this.#renderListo) return;
    this.#renderListo = true;
    const hooks: NonNullable<RenderHoja['renderers']> = {
      code: (datos) => '<code class="md-iswc-code" data-mode="inline">' + escapar(datos.code ?? '') + '</code>',
      // El bloque de codigo lo pinta el kit; solo se le pasa el tema del comentario
      // (el que contrasta con su propia superficie). El HTML es el del nucleo: el hook
      // lo llama y solo le anade el atributo.
      codeblock: (_datos, porDefecto) => porDefecto().replace(/<iswc-code\b/, '<iswc-code ' + TEMA_CODIGO),
    };
    if (customElements.get('iswc-md-render')) {
      render.renderers = hooks;
      return;
    }
    void customElements.whenDefined('iswc-md-render').then(() => {
      render.renderers = hooks;
    });
  }

  /** Pide al loader los tags del kit que el visor usa dentro de su shadow. */
  async #asegurar(tags: string[]): Promise<void> {
    const faltan = tags.filter((t) => !customElements.get(t));
    if (!faltan.length) return;
    const loader = (globalThis as { iswcLoader?: { ensure?: (t: string) => Promise<unknown> } }).iswcLoader;
    if (!loader?.ensure) return;
    await Promise.all(
      faltan.map(async (tag) => {
        try {
          await loader.ensure!(tag);
        } catch {
          /* el loader no trae ese tag: se sigue con lo que haya */
        }
      }),
    );
  }
}

precargarCss(import.meta.url, 'docs-book');
define('docs-book', DocsBook);
export { DocsBook };
