/**
 * html-sin-comentarios.test.ts
 * regla del autor (2026-12-22): ningún HTML FUENTE del repo lleva `<!-- -->` ni
 * comentarios CSS en su <style> inline. La documentación va en un .md o en comentarios del .ts/.scss; las anclas
 * del build son elementos (`<template data-iswc="…">`), no comentarios. Se ignoran los HTML generados
 * (dist/, vendor/, node_modules/).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const RAIZ = join(import.meta.dirname!, '../../..');
const SALTAR = new Set(['node_modules', 'dist', 'vendor', '.git', '.worktrees', 'wt']);

function htmls(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) {
      if (!SALTAR.has(n) && !n.startsWith('.tmp')) htmls(p, out);
      continue;
    }
    if (n.endsWith('.html')) out.push(p);
  }
  return out;
}

test('ningún HTML fuente lleva comentarios <!-- --> ni en su <style>', () => {
  const sucios: string[] = [];
  for (const f of htmls(RAIZ)) {
    const t = readFileSync(f, 'utf8');
    const estilos = [...t.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
    if (t.includes('<!--') || estilos.includes('/*')) sucios.push(relative(RAIZ, f).split(sep).join('/'));
  }
  assert.deepEqual(sucios, [], 'HTML con comentarios: muévelos a un .md o a comentarios del .ts/.scss');
});
