/**
 * vendor.test.ts — guardián del consumo del kit (V-VEN).
 *
 * El kit `iswc-base` se consume por CDN con pin. Lo único que puede vivir en `vendor/` es lo que
 * NO se puede consumir por CDN, y con un README que diga POR QUÉ.
 *
 * V-VEN1  Como máximo UNA carpeta `vendor` en el repo.
 * V-VEN2  La carpeta `vendor` tiene README que explica qué no se puede consumir por CDN.
 * V-VEN3  En `vendor/` no hay herramientas del kit (código): el kit se consume por CDN.
 * V-VEN4  La herramienta de pines del kit se llama por CDN, con el SHA de 40 hex (no una ruta local).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const RAIZ = join(import.meta.dirname!, '../../..');
const SALTAR = new Set(['node_modules', 'dist', '.git', '.tmp-scss']);

/** Las carpetas `vendor*` del repo (una app ISWC: una). */
function carpetasVendor(): string[] {
  const salida: string[] = [];
  const camina = (p: string): void => {
    if (!existsSync(p)) return;
    for (const e of readdirSync(p, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const q = join(p, e.name);
      if (SALTAR.has(e.name)) continue;
      if (e.name.startsWith('vendor')) salida.push(q);
      camina(q);
    }
  };
  camina(RAIZ);
  return salida.sort();
}

/** Los ficheros de código (una herramienta) de dentro de `vendor/`. */
function codigoVendor(): string[] {
  const salida: string[] = [];
  const camina = (p: string): void => {
    if (!existsSync(p)) return;
    for (const e of readdirSync(p, { withFileTypes: true })) {
      const q = join(p, e.name);
      if (e.isDirectory()) {
        camina(q);
        continue;
      }
      if (/\.(ts|js|mjs|cjs)$/.test(e.name)) salida.push(relative(RAIZ, q).replace(/\\/g, '/'));
    }
  };
  for (const c of carpetasVendor()) camina(c);
  return salida.sort();
}

const rel = (f: string): string => relative(RAIZ, f).replace(/\\/g, '/');

test('V-VEN1 — el repo tiene como máximo una carpeta vendor', () => {
  const carpetas = carpetasVendor();
  assert.ok(carpetas.length <= 1, `carpetas vendor de más: ${carpetas.map(rel).join(', ')}`);
});

test('V-VEN2 — la carpeta vendor dice POR QUÉ (qué no se puede consumir por CDN)', () => {
  for (const carpeta of carpetasVendor()) {
    const readme = join(carpeta, 'README.md');
    assert.ok(existsSync(readme), `la carpeta vendor no dice por qué existe: falta ${rel(readme)}`);
    const texto = readFileSync(readme, 'utf8');
    assert.match(texto, /CDN/, `${rel(readme)} no explica el consumo por CDN`);
    assert.ok(texto.trim().length > 200, `${rel(readme)} no explica qué no se puede consumir por CDN`);
  }
});

test('V-VEN3 — en vendor no hay herramientas del kit: el kit se consume por CDN', () => {
  const codigo = codigoVendor();
  assert.deepEqual(codigo, [], `herramientas del kit vendorizadas (deben ir por CDN): ${codigo.join(', ')}`);
});

test('V-VEN4 — la herramienta de pines del kit se llama por CDN, con SHA de 40 hex', () => {
  const script = join(RAIZ, 'agents', 'scripts', 'pin.ts');
  assert.ok(existsSync(script), 'falta agents/scripts/pin.ts (el que llama a la herramienta por CDN)');
  const texto = readFileSync(script, 'utf8');
  assert.match(texto, /cdn\.jsdelivr\.net\/gh\//, 'la herramienta del kit se tiene que pedir al CDN');
  assert.match(texto, /\[0-9a-f\]\{40\}/, 'el pin del kit se tiene que resolver a un SHA de 40 hex');
  assert.doesNotMatch(texto, /src\/vendor\//, 'la herramienta del kit no se puede llamar por ruta local');
});
