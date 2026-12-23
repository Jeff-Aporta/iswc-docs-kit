/**
 * figura.test.ts — el bloque ```iswc-figura (puro, sin DOM): tipo, rutas del SVG y PNG, errores.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const { figuraHtml, kindDeTipo, traducirFigura, traducirTabsFigura } = await import('../../../dist/cdn/js/components/docs/figura.js');
const resolver = (src: string) => ({ rel: `a/${src}`, abs: `https://x.test/a/${src}` });

test('kindDeTipo acepta etiquetas iswc, iswd y el nombre pelado', () => {
  assert.equal(kindDeTipo('iswc-er'), 'er');
  assert.equal(kindDeTipo('iswd-er-diagram'), 'er');
  assert.equal(kindDeTipo('component-diagram'), 'component');
  assert.equal(kindDeTipo('iswc-flowchart'), 'flowchart');
  assert.equal(kindDeTipo('nada'), '');
});

test('figuraHtml: img perezosa y tres enlaces con rutas hermanas', () => {
  const h = figuraHtml('{"tipo":"er","src":"m.json","alt":"M \\"x\\""}', resolver, 'https://v.test/view.html');
  assert.match(h, /<img src="a\/m\.svg"[^>]*loading="lazy"[^>]*decoding="async"/);
  assert.match(h, /width="960" height="540"/);
  assert.match(h, /href="a\/m\.png" target="_blank" rel="noopener"/);
  assert.match(h, /href="https:\/\/v\.test\/view\.html\?kind=er&amp;src=https%3A%2F%2Fx\.test%2Fa%2Fm\.json"/);
  assert.match(h, /alt="M &quot;x&quot;"/);
});

test('figuraHtml: JSON roto, tipo o src inválidos dan un aviso y ninguna imagen', () => {
  for (const malo of ['{no', '{"tipo":"nada","src":"m.json"}', '{"tipo":"er","src":"m.png"}']) {
    const h = figuraHtml(malo, resolver);
    assert.match(h, /role="alert"/);
    assert.doesNotMatch(h, /<img/);
  }
});

test('traducirFigura solo toca los bloques iswc-figura', () => {
  assert.match(traducirFigura('```iswc-figura\n{"tipo":"er","src":"m.json"}\n```', resolver), /<figure/);
  const otro = '```js\nconsole.log(1)\n```';
  assert.equal(traducirFigura(otro, resolver), otro);
});

test('traducirTabsFigura: dos figuras entre --- forman un grupo de pestañas con su etiqueta', () => {
  const fig = (tab: string) => '```iswc-figura\n' + JSON.stringify({ tipo: 'er', src: 'm.json', tab }) + '\n```';
  const md = `Antes\n\n---\n${fig('Uno')}\n\n${fig('Dos')}\n---\n\nDespués`;
  const h = traducirTabsFigura(md, resolver);
  assert.match(h, /<iswc-tab-group class="md-tabs" id="figtabs-1" state active="figtabs-1-0">/);
  assert.match(h, /<iswc-tab slot="nav" panel="figtabs-1-0">Uno<\/iswc-tab><iswc-tab slot="nav" panel="figtabs-1-1">Dos<\/iswc-tab>/);
  assert.equal((h.match(/<figure/g) ?? []).length, 2);
  assert.match(h, /^Antes/);
  assert.match(h, /Después$/);
});

test('traducirTabsFigura: una sola figura, o algo que no es figura, deja el texto igual', () => {
  const fig = '```iswc-figura\n{"tipo":"er","src":"m.json"}\n```';
  for (const md of [`---\n${fig}\n---`, `---\n${fig}\n\ntexto suelto\n${fig}\n---`, '```md\n---\n' + fig + '\n' + fig + '\n---\n```']) {
    assert.equal(traducirTabsFigura(md, resolver), md);
  }
});
