/**
 * read-page.ts — una página con lo suyo: el HTML y los archivos de al lado que carga (`./index.js`, `./index.vista.js`…).
 *
 * Las páginas son cortas: su marcado y su arranque viven a su lado. Quien comprueba «qué trae la página» lee el conjunto.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** Los `.js`/`.css` de al lado que carga una página, relativos a ella. */
export const neighbors = (html: string): string[] =>
  [...html.matchAll(/\s(?:src|href)="\.\/([^"?#/]+\.(?:js|css))(?:\?[^"]*)?"/g)].map((m) => m[1]!);

/** El texto de la página seguido del de sus vecinos. */
export function readPage(file: string): string {
  const html = readFileSync(file, 'utf8');
  const near = neighbors(html).map((name) => join(dirname(file), name)).filter((path) => existsSync(path));
  return [html, ...near.map((path) => readFileSync(path, 'utf8'))].join('\n');
}
