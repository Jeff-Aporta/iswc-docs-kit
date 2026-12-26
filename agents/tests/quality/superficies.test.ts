/**
 * superficies.test.ts — el color de la letra sale de su fondo, y las esquinas de los tokens del kit.
 *
 * C-SUP1  Una regla SCSS que pinta un fondo del tema fija también el contexto de letra (`superficie`) en esa misma regla.
 * C-SUP2  Ningún radio a mano: solo `--iswc-radius`, `--iswc-radius-sm`, píldoras (999px) y cero.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../routes.ts';

const SRC = join(ROOT, 'src');
const SHEETS = (readdirSync(SRC, { recursive: true }) as string[])
  .map((f) => f.replace(/\\/g, '/'))
  .filter((f) => f.endsWith('.scss') && !f.startsWith('vendor/'))
  .map((f) => ({ file: f, css: withoutComments(readFileSync(join(SRC, f), 'utf8')) }));

function withoutComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1');
}

/** El cuerpo propio (sin lo anidado) de cada regla que pinta un fondo del tema sin contexto de letra. */
function naked(css: string): string[] {
  const found: string[] = [];
  const stack = [{ selector: '', body: '' }];
  let text = '';
  for (let i = 0; i < css.length; i++) {
    const c = css[i]!;
    if (c === '{' && css[i - 1] !== '#') {
      const cut = Math.max(text.lastIndexOf(';'), text.lastIndexOf('\u0000')) + 1;
      stack.at(-1)!.body += text.slice(0, cut);
      stack.push({ selector: text.slice(cut).trim().replace(/\s+/g, ' '), body: '' });
      text = '';
    } else if (c === '}' && !/#\{[^}]*$/.test(text)) {
      const rule = stack.pop()!;
      const body = rule.body + text;
      if (/background(-color)?:[^;]*var\(--iswc-(bg|bg-soft|bg-elev|bg-page|code-bg)[,)]/.test(body) && !/superficie\(|papel/.test(body)) found.push(rule.selector);
      text = '';
    } else text += c;
  }
  return found;
}

test('C-SUP1 — quien pinta un fondo del tema fija su letra', () => {
  assert.deepEqual(naked('.a { background: var(--iswc-bg-soft); .b { color: red; } }'), ['.a'], 'el detector ve una regla sin contexto');
  assert.deepEqual(naked('.a { @include core.superficie(var(--iswc-bg)); background: var(--iswc-bg); }'), [], 'y acepta la que lo fija');
  const missing = SHEETS.flatMap(({ file, css }) => naked(css).map((selector) => `${file} ${selector}`));
  assert.deepEqual(missing, []);
});

test('C-SUP2 — ningún radio a mano', () => {
  const loose = SHEETS.flatMap(({ file, css }) =>
    [...css.matchAll(/(?:border[\w-]*-radius|-radius):\s*([^;}]+)/g)]
      .map((m) => m[1]!.trim())
      .filter((value) => !/^(?:(?:0|999px|50%|inherit|var\(--iswc-radius(?:-sm)?\)|t\.radio\((?:sm|md)\))\s*)+$/.test(value))
      .map((value) => `${file} ${value}`));
  assert.ok(SHEETS.length > 20, 'hay hojas que mirar');
  assert.deepEqual(loose, []);
});
