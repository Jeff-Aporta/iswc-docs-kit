/**
 * html-corto.test.ts — las páginas del repo son cortas: el HTML declara y lo demás vive a su lado.
 *
 *   W-HC-01  ninguna página pasa de 40 líneas ni trae estilos o guiones dentro
 *   W-HC-02  cada excepción sigue haciendo falta (si no, sobra en la lista)
 *   W-HC-03  lo que carga cada página (`./x.js`, `./x.css`) está en git
 *   W-HC-04  todas arrancan con el mismo módulo (`page-boot`)
 *   W-HC-05  ningún texto del repo está doble codificado (tildes rotas)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { neighbors, readPage } from '../read-page.ts';

const ROOT = new URL('../../..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const MAX_LINES = 40;
/** Página → por qué no cabe en 40 líneas. */
const EXCEPTIONS: Record<string, string> = {
  'index.html': 'la portada: los buscadores y las redes leen sus metadatos del HTML, sin ejecutar nada',
};
const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
const pages = tracked.filter((file) => file.endsWith('.html') && !file.startsWith('dist/'));
const read = (file: string): string => readFileSync(join(ROOT, file), 'utf8');
const lines = (file: string): number => read(file).trimEnd().split('\n').length;

test('W-HC-01 las páginas son cortas y sin estilos ni guiones dentro', () => {
  assert.ok(pages.length > 30, `solo se ven ${pages.length} páginas`);
  const bad: string[] = [];
  for (const page of pages) {
    const html = read(page);
    if (!EXCEPTIONS[page] && lines(page) > MAX_LINES) bad.push(`${page}: ${lines(page)} líneas`);
    if (/<style[\s>]/.test(html)) bad.push(`${page}: <style> dentro`);
    for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) if (!/\ssrc=|json|importmap/.test(m[1]!) && m[2]!.trim()) bad.push(`${page}: guion dentro`);
  }
  assert.deepEqual(bad, []);
});

test('W-HC-02 cada excepción sigue haciendo falta', () => {
  for (const page of Object.keys(EXCEPTIONS)) assert.ok(pages.includes(page) && lines(page) > MAX_LINES, `${page} ya no necesita excepción`);
});

test('W-HC-03 lo que carga cada página está en git', () => {
  assert.deepEqual(neighbors('<link href="./b.css?v=1"><script src="./b.js"></script><a href="./otra/"></a>'), ['b.css', 'b.js']);
  const known = new Set(tracked);
  const missing = pages.flatMap((page) => neighbors(read(page)).map((name) => join(dirname(page), name).replaceAll('\\', '/')).filter((file) => !known.has(file)).map((file) => `${page} → ${file}`));
  assert.deepEqual(missing, []);
});

test('W-HC-04 todas las páginas arrancan con page-boot', () => {
  assert.deepEqual(pages.filter((page) => !/dist\/cdn\/js\/page-boot\.js/.test(readPage(join(ROOT, page)))), []);
});

test('W-HC-05 ningún texto está doble codificado', () => {
  const broken = /[\u00c2\u00c3][\u0080-\u00bf]|\u00e2\u20ac/;
  assert.ok(broken.test('p\u00c3\u00a1rrafo'), 'el control no ve las tildes rotas');
  const texts = tracked.filter((file) => /^(docs|view|src|index)/.test(file) && /\.(html|js|ts|scss|css|json|md)$/.test(file) && !file.includes('/vendor/'));
  assert.deepEqual(texts.filter((file) => broken.test(read(file))), []);
});
