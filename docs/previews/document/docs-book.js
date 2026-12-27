import '../../../dist/cdn/js/components/docs/docs-book.js';
import { section, montar } from '../../preview-kit.js';

const HOJAS = [
  { ruta: 'inicio.md', titulo: 'Punto de entrada', texto: [
    '# El visor de hojas',
    '',
    'El indice de hojas esta a la izquierda, la hoja en el centro y el indice de la hoja a la derecha.',
    '',
    '## Como se navega',
    '',
    'El estado va en la URL: cada hoja abierta es un estado, y el boton atras del navegador vuelve a ella.',
    '',
    '## Los bloques de codigo',
    '',
    'Los pinta el kit, con su boton de copiar.',
    '',
    '```ts',
    "const hoja = 'inicio.md';",
    '```',
  ].join('\n') },
  { ruta: '010-Guia/010-Empezar.md', titulo: 'Empezar', texto: [
    '# Empezar',
    '',
    'Una hoja dentro de una carpeta: el indice la agrupa.',
    '',
    '## Requisitos',
    '',
    '- Un navegador con shadow DOM.',
    '- El loader del kit.',
  ].join('\n') },
];

const book = document.createElement('docs-book');
book.setAttribute('brand', 'ISWC');
book.setAttribute('main', 'inicio.md');
book.style.cssText = 'display:block;height:32rem;min-height:0;border:1px solid var(--iswc-border);border-radius:12px;overflow:hidden';

const lista = document.createElement('script');
lista.type = 'application/json';
lista.textContent = JSON.stringify(HOJAS.map((h) => h.ruta));
book.append(lista);

for (const hoja of HOJAS) {
  const embebida = document.createElement('script');
  embebida.type = 'text/markdown';
  embebida.dataset.ruta = hoja.ruta;
  embebida.textContent = hoja.texto;
  book.append(embebida);
}

montar('docs-book', 'El visor de documentacion en markdown: indice de hojas a la izquierda, hoja al centro e indice de la hoja a la derecha. El estado vive en ?s= (base64url).', [
  section('Un libro', 'Dos hojas: una en la raiz y otra en una carpeta. La carpeta agrupa en el indice.', book),
]);
