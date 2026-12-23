/**
 * svg-estilos.ts — optimiza un SVG de diagrama antes de guardarlo como archivo estático.
 *
 * `optimizarSvg` se ejecuta DENTRO de la página de render (se inyecta con `.toString()`), así que no puede usar
 * nada de fuera de su cuerpo. Recibe el `<svg>` clonado y el CSS de la shadow root del componente, lo deja en
 * el propio clon (un único `<style>` al principio) y quita lo que una imagen estática no usa:
 *  - los `<style>` que el componente puso dentro del SVG se juntan con el CSS de la shadow root en uno solo;
 *  - sin `@import` (como `<img>` el navegador no carga fuentes externas: solo costaba bytes);
 *  - sin las reglas cuyo selector no coincide con ningún elemento del SVG (tooltips, fichas, etc. del componente vivo),
 *    sin reglas repetidas, sin `@keyframes` que nadie usa y todo minificado;
 *  - sin el atributo `font-family` de cada `<text>` cuando la regla `svg text` ya dice lo mismo;
 *  - sin los `class` ni los `data-*` que ninguna regla del CSS que quedó referencia.
 * Devuelve el CSS final (vacío si no queda nada).
 */
export function optimizarSvg(clon: SVGElement, texto: string): string {
  const dinamicas = /:(hover|focus-visible|focus-within|focus|active|visited|target)/g;
  const minDecl = (t: string): string => t.replace(/(^|;)\s*([\w-]+):\s+/g, '$1$2:').replace(/;\s+/g, ';').replace(/;$/, '');
  const propios = Array.from(clon.querySelectorAll('style'));
  const crudo = [texto, ...propios.map((s) => s.textContent ?? '')].join('\n');
  for (const s of propios) s.remove();
  const hoja = new CSSStyleSheet();
  hoja.replaceSync(crudo.replace(/@import[^;]*;/g, ''));
  const marcado = clon.outerHTML;
  const sirve = (sel: string): boolean => {
    try {
      const s = sel.replace(dinamicas, '');
      return clon.matches(s) || !!clon.querySelector(s);
    } catch {
      return true;
    }
  };
  const vistas = new Set<string>();
  const animaciones: [string, string][] = [];
  const reglas = (lista: CSSRuleList): string => {
    const salida: string[] = [];
    for (const r of Array.from(lista)) {
      let t: string | null = null;
      if (r instanceof CSSStyleRule) {
        if (sirve(r.selectorText) && r.style.length) t = r.selectorText.replace(/\s*,\s*/g, ',').replace(/\s*>\s*/g, '>') + '{' + minDecl(r.style.cssText) + '}';
      } else if (r instanceof CSSKeyframesRule) {
        animaciones.push([r.name, '@keyframes ' + r.name + '{' + Array.from(r.cssRules).map((k) => (k as CSSKeyframeRule).keyText + '{' + minDecl((k as CSSKeyframeRule).style.cssText) + '}').join('') + '}']);
      } else if (r instanceof CSSMediaRule) {
        const dentro = reglas(r.cssRules);
        if (dentro) t = '@media ' + r.conditionText + '{' + dentro + '}';
      } else if (r instanceof CSSSupportsRule) {
        const dentro = reglas(r.cssRules);
        if (dentro) t = '@supports ' + r.conditionText + '{' + dentro + '}';
      } else if (r instanceof CSSFontFaceRule) {
        t = r.cssText.replace(/\s+/g, ' ');
      }
      if (t && !vistas.has(t)) {
        vistas.add(t);
        salida.push(t);
      }
    }
    return salida.join('');
  };
  let css = reglas(hoja.cssRules);
  for (const [nombre, regla] of animaciones) if ((marcado.includes(nombre) || css.includes(nombre)) && !css.includes(regla)) css += regla;

  const fam = (Array.from(hoja.cssRules).find((r) => r instanceof CSSStyleRule && r.selectorText.split(',').some((s) => s.trim() === 'svg text')) as CSSStyleRule | undefined)?.style.fontFamily;
  const norm = (x: string | null): string => (x ?? '').replace(/["'\s]/g, '');
  let familia = fam;
  if (!familia) {
    const attrs = Array.from(clon.querySelectorAll('text'), (t) => t.getAttribute('font-family'));
    if (attrs.length > 1 && attrs[0] && attrs.every((v) => v === attrs[0])) {
      familia = attrs[0];
      css += 'svg text{font-family:' + attrs[0] + '}';
    }
  }
  const usadas = new Set(Array.from(css.matchAll(/\.([\w-]+)/g), (m) => m[1]));
  const datos = new Set(Array.from(css.matchAll(/\[(data-[\w-]+)/g), (m) => m[1]));
  const todos = [clon, ...Array.from(clon.querySelectorAll('*'))];
  for (const e of todos) {
    if (familia && e.localName === 'text' && norm(e.getAttribute('font-family')) === norm(familia)) e.removeAttribute('font-family');
    if (e.hasAttribute('class')) {
      const quedan = (e.getAttribute('class') ?? '').split(/\s+/).filter((c) => c && usadas.has(c));
      if (quedan.length) e.setAttribute('class', quedan.join(' '));
      else e.removeAttribute('class');
    }
    for (const a of Array.from(e.attributes)) if (a.name.startsWith('data-') && !datos.has(a.name)) e.removeAttribute(a.name);
  }
  return css;
}

/** Versión del formato de los SVG; subirla obliga a regenerar los SVG ya existentes. */
export const VERSION_SVG = '2';
