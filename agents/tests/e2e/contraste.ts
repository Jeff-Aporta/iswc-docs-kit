/** contraste.ts — la medida de contraste que comparten las pruebas e2e del visor (sin IA: colores leídos en el navegador). */
export type Rgba = [number, number, number, number];
export type Lectura = { etiqueta: string; texto: string; color: Rgba; fondo: Rgba };

/**
 * MEDIR en el navegador: el color de cada cosa y el fondo que tiene debajo (compuesto hacia
 * arriba por el árbol plano, cruzando shadow roots).
 */
export const MEDIR = `(() => {
  const surface = document.createElement('canvas');
  surface.width = surface.height = 1;
  const ctx = surface.getContext('2d');
  /** Un color (cualquier sintaxis) a [r, g, b, a]. */
  const toRgba = (color) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#0000';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  /* El padre en el ÁRBLO PLANO: un elemento proyectado en una ranura cuelga del <slot>,
     no de su padre en el DOM (si no, la barra lateral no se vería). */
  const parent = (el) => {
    if (el.assignedSlot) return el.assignedSlot;
    return el.parentElement ?? (el.getRootNode() instanceof ShadowRoot ? el.getRootNode().host : null);
  };
  /** El fondo efectivo: las capas del elemento hacia arriba, compuestas de abajo arriba. */
  const effectiveBg = (el) => {
    const layers = [];
    let node = el;
    while (node) {
      const cs = getComputedStyle(node);
      const c = toRgba(cs.backgroundColor);
      if (c[3] > 0) layers.push(c);
      node = parent(node);
    }
    if (!layers.length) return toRgba('#ffffff');
    let bg = layers[layers.length - 1];
    for (let i = layers.length - 2; i >= 0; i--) {
      const top = layers[i];
      const alpha = top[3] + bg[3] * (1 - top[3]);
      bg = [
        (top[0] * top[3] + bg[0] * bg[3] * (1 - top[3])) / alpha,
        (top[1] * top[3] + bg[1] * bg[3] * (1 - top[3])) / alpha,
        (top[2] * top[3] + bg[2] * bg[3] * (1 - top[3])) / alpha,
        alpha,
      ];
    }
    return bg;
  };
  /** La opacidad acumulada: un texto con el padre al 60% se ve al 60%. */
  const effectiveOpacity = (el) => {
    let opacidad = 1;
    let node = el;
    while (node) {
      opacidad *= Number(getComputedStyle(node).opacity);
      node = parent(node);
    }
    return opacidad;
  };
  /** Texto que solo existe para el lector de pantalla: no se ve, no se mide. */
  const srOnly = (el) => {
    if (el.getAttribute('aria-hidden') === 'true') return true;
    const clases = typeof el.className === 'string' ? el.className : '';
    if (/sr-only|sr-status|visualmente|visually/.test(clases)) return true;
    const cs = getComputedStyle(el);
    if (cs.clip && /^rect\\(0px, 0px, 0px, 0px\\)/.test(cs.clip)) return true;
    if (cs.clipPath && cs.clipPath.includes('inset(50%)')) return true;
    return false;
  };
  const found = [];
  const recorrer = (raiz) => {
    for (const nodo of raiz.childNodes) {
      if (nodo.nodeType !== 1) continue;
      const el = nodo;
      const cs = getComputedStyle(el);
      const visible = cs.display !== 'none' && cs.visibility !== 'hidden' && el.getClientRects().length > 0;
      const propio = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent || '').join('').trim();
      const clases = typeof el.className === 'string' ? el.className : '';
      if (propio && visible && !srOnly(el)) {
        const fondo = effectiveBg(el);
        const color = toRgba(cs.color);
        const opacidad = effectiveOpacity(el);
        /* El color EFFECTIVO del texto: el que se ve, con la opacidad de sus ancestros. */
        const alfa = opacidad * color[3];
        const efectivo = [
          (color[0] * alfa + fondo[0] * (1 - alfa)),
          (color[1] * alfa + fondo[1] * (1 - alfa)),
          (color[2] * alfa + fondo[2] * (1 - alfa)),
          1,
        ];
        const etiqueta = el.tagName.toLowerCase() + (clases ? '.' + clases.trim().split(/\\s+/).join('.') : '');
        found.push({ etiqueta, texto: propio.slice(0, 80), color: efectivo, fondo });
      }
      if (el.shadowRoot) recorrer(el.shadowRoot);
      recorrer(el);
    }
  };
  recorrer(document.body);
  return found;
})()`;

/** Luminancia relativa (WCAG). */
const luminance = ([r, g, b]: Rgba): number => {
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

/** Ratio de contraste entre dos colores (WCAG 2.x). */
export const contrast = (a: Rgba, b: Rgba): number => {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};
