/**
 * Busca y repara texto doble codificado (UTF-8 leído como cp1252 y vuelto a guardar). Es el guion del
 * runbook `codificacion-doble`.
 *
 * Uso: node agents/scripts/runbooks/reparar-texto.mjs <carpeta o archivo>...            solo informa
 *      node agents/scripts/runbooks/reparar-texto.mjs --aplicar <carpeta o archivo>...  repara
 *
 * Trabaja línea a línea: una línea que mezcla texto bueno y roto no se toca, se lista para arreglarla a mano.
 * Sale con 0 si no queda texto roto, con 1 si queda y con 2 si el uso está mal.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const EXTENSIONS = /\.(ts|md|scss|html|json|mjs)$/;
const SKIPPED = new Set(['node_modules', '.git', 'dist']);
const MAX_PASSES = 5;

/** La marca del texto doble codificado: U+00C2 o U+00C3 y un carácter de continuación, o U+00E2 y el signo del euro. */
const BROKEN = /[\u00c2\u00c3][\u0080-\u00bf\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u0192\u02c6\u02dc\u2013-\u2122]|\u00e2\u20ac/;

/** Los caracteres que cp1252 pone entre 0x80 y 0x9f. */
const CP1252 = new Map([...'€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'].map((c, i) => [
  c,
  [0x80, 0x82, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x8b, 0x8c, 0x8e, 0x91, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0x9b, 0x9c, 0x9e, 0x9f][i],
]));

/** Deshace una vuelta, o `null` si la línea no es entera texto doble codificado. */
function undo(line) {
  const bytes = [];
  for (const c of line) {
    const byte = CP1252.get(c) ?? c.codePointAt(0);
    if (byte > 0xff) return null;
    bytes.push(byte);
  }
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(Uint8Array.from(bytes));
  } catch {
    return null;
  }
}

/** Repara un texto. `pending` son las líneas (desde 1) que siguen rotas. */
export function repair(text) {
  const pending = [];
  const fixed = text.split('\n').map((line, i) => {
    let current = line;
    for (let pass = 0; pass < MAX_PASSES && BROKEN.test(current); pass++) {
      const next = undo(current);
      if (next === null) break;
      current = next;
    }
    if (BROKEN.test(current)) pending.push(i + 1);
    return current;
  });
  return { text: fixed.join('\n'), pending };
}

/** Los archivos de texto de una ruta. */
function filesIn(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path, { withFileTypes: true }).flatMap((e) => {
    if (SKIPPED.has(e.name)) return [];
    const child = join(path, e.name);
    if (e.isDirectory()) return filesIn(child);
    return e.isFile() && EXTENSIONS.test(e.name) ? [child] : [];
  });
}

function main(args) {
  const apply = args.includes('--aplicar');
  const paths = args.filter((a) => !a.startsWith('--'));
  if (!paths.length || paths.some((p) => !existsSync(p))) {
    console.error('uso: node agents/scripts/runbooks/reparar-texto.mjs [--aplicar] <carpeta o archivo>...');
    return 2;
  }
  let broken = 0;
  for (const file of paths.flatMap(filesIn)) {
    const original = readFileSync(file, 'utf8');
    if (!BROKEN.test(original)) continue;
    const { text, pending } = repair(original);
    if (apply && text !== original) writeFileSync(file, text);
    if (!apply || pending.length) broken++;
    const manual = pending.length ? ` · a mano, líneas ${pending.join(', ')}` : '';
    console.log(`${apply && !pending.length ? 'reparado' : 'roto'} ${file}${manual}`);
  }
  console.log(broken ? `${broken} archivo(s) con texto roto` : 'sin texto roto');
  return broken ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));
