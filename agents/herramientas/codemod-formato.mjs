#!/usr/bin/env node
// @ts-check
/**
 * Codemod de la REGLA 1 del autor (11-dic-2026): UNA SENTENCIA POR LÍNEA.
 *
 * Parte una línea que tiene varias sentencias en una línea por sentencia, y EXPANDE los
 * bloques a varias líneas (`if (x) { a(); b(); }` → el `if` con su cuerpo en tres líneas).
 * No toca la lógica: solo reparte y expande.
 *
 * El detector (check-formato.mjs) sabe distinguir un BLOQUE de un LITERAL DE OBJETO: el `;`
 * de un campo de un objeto no es una sentencia, así que un objeto no se parte.
 *
 * Uso:
 *   node agents/herramientas/codemod-formato.mjs --repo <carpeta>            # informa (dry-run)
 *   node agents/herramientas/codemod-formato.mjs --repo <carpeta> --aplicar  # escribe
 *   node agents/herramientas/codemod-formato.mjs --fichero <fichero> --aplicar
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contextoLlave, enmascararLineas, lineasConDosSentencias } from './check-formato.mjs';

const ES_MODULO = !process.argv[1] || fileURLToPath(import.meta.url) !== process.argv[1];

/**
 * Empareja la llave que se abre en `i`: devuelve el índice de la llave que la cierra
 * (`-1` si no cierra en la línea).
 *
 * @param {string} codigo - La línea enmascarada.
 * @param {number} i - Índice de la llave que abre.
 * @returns {number}
 */
export function emparejar(codigo, i) {
  let nivel = 0;
  for (let k = i; k < codigo.length; k++) {
    if (codigo[k] === '{') nivel++;
    else if (codigo[k] === '}') {
      nivel--;
      if (nivel === 0) return k;
    }
  }
  return -1;
}

/**
 * Expande una línea con varias sentencias en varias líneas (una por sentencia), expandiendo
 * los bloques que contengan.
 *
 * @param {string} linea - La línea original.
 * @param {string} codigo - La línea enmascarada (misma longitud).
 * @param {string} sangria - La sangría de las líneas que salen.
 * @returns {string[]}
 */
export function expandirLinea(linea, codigo, sangria) {
  /** @type {string[]} */
  const partes = [];
  /** @type {('blk'|'obj')[]} */
  const pila = [];
  let i = 0;
  let ini = 0;
  while (i < linea.length) {
    const c = codigo[i];
    if (c === '{') {
      const cierre = emparejar(codigo, i);
      if (contextoLlave(codigo, i) === 'blk' && cierre > 0) {
        const cabeza = linea.slice(ini, i).trim();
        partes.push(cabeza ? `${sangria}${cabeza} {` : `${sangria}{`);
        partes.push(...expandirLinea(linea.slice(i + 1, cierre), codigo.slice(i + 1, cierre), `${sangria}  `));
        partes.push(`${sangria}}`);
        i = cierre + 1;
        ini = i;
        continue;
      }
      if (cierre > 0) pila.push('obj');
      i++;
      continue;
    }
    if (c === '}') {
      if (pila.length) pila.pop();
      i++;
      continue;
    }
    if (c === ';' && pila.length === 0) {
      const stmt = linea.slice(ini, i + 1).trim();
      if (stmt) partes.push(`${sangria}${stmt}`);
      ini = i + 1;
      while (ini < linea.length && (codigo[ini] === ' ' || codigo[ini] === '\t')) ini++;
      i = ini;
      continue;
    }
    i++;
  }
  const cola = linea.slice(ini).trim();
  if (cola) partes.push(`${sangria}${cola}`);
  return partes;
}

/**
 * Une el cierre de un bloque con lo que viene detrás (`} catch {`, `} else {`).
 *
 * @param {string[]} partes
 * @returns {string[]}
 */
export function unirCierres(partes) {
  /** @type {string[]} */
  const out = [];
  for (const p of partes) {
    const prev = out[out.length - 1];
    if (prev && prev.endsWith('}') && /^(catch|else|while|\)|,)/.test(p.trim())) {
      out[out.length - 1] = `${prev} ${p.trim()}`;
      continue;
    }
    out.push(p);
  }
  return out;
}

/**
 * Parte una línea en varias (una por sentencia). Devuelve la línea tal cual si no hay nada que partir.
 *
 * @param {string} linea - La línea original.
 * @param {string} codigo - La línea enmascarada (misma longitud).
 * @param {string} [sangria] - La sangría de la línea.
 * @returns {string[]} Las líneas resultantes.
 */
export function partirLinea(linea, codigo, sangria = '') {
  const partes = unirCierres(expandirLinea(linea, codigo, sangria));
  if (partes.length <= 1) return [linea];
  return partes;
}

/**
 * Aplica el codemod a un texto.
 *
 * @param {string} texto
 * @returns {{texto: string, cambios: number}}
 */
export function aplicar(texto) {
  const eol = texto.includes('\r\n') ? '\r\n' : '\n';
  const lineas = texto.split(/\r?\n/);
  const codigos = enmascararLineas(lineas);
  const malas = new Set(lineasConDosSentencias(codigos));
  /** @type {string[]} */
  const out = [];
  let cambios = 0;
  for (let n = 0; n < lineas.length; n++) {
    const linea = lineas[n];
    const codigo = codigos[n];
    // DEFENSA: si el enmascarado no ha conservado la longitud de la línea, no se parte (nunca partir a ciegas).
    if (codigo.length !== linea.length || !malas.has(n + 1)) {
      out.push(linea);
      continue;
    }
    const sangria = linea.match(/^[ \t]*/)?.[0] ?? '';
    const partes = partirLinea(linea, codigo, sangria);
    if (partes.length > 1) cambios += partes.length - 1;
    out.push(...partes);
  }
  return { texto: out.join(eol), cambios };
}

if (!ES_MODULO) {
  const args = process.argv.slice(2);
  const opt = (/** @type {string} */ n, /** @type {string} */ d) => {
    const i = args.indexOf(n);
    return i >= 0 ? args[i + 1] : d;
  }
  ;
  const FICHERO = opt('--fichero', '');
  const REPO = opt('--repo', '');
  const APLICAR = args.includes('--aplicar');
  if (REPO) {
    const { ficherosCodigo } = await import('./check-formato.mjs');
    let ficheros = 0;
    let cambios = 0;
    for (const f of ficherosCodigo(REPO)) {
      const t = readFileSync(f, 'utf8');
      const r = aplicar(t);
      if (!r.cambios) continue;
      ficheros++;
      cambios += r.cambios;
      if (APLICAR) writeFileSync(f, r.texto, 'utf8');
      console.log(`${relative(REPO, f).split(sep).join('/')}: ${r.cambios}`);
    }
    console.log(`\n${ficheros} ficheros, ${cambios} líneas partidas${APLICAR ? ' (escrito)' : ' (dry-run)'}`);
  } else if (FICHERO) {
    const t = readFileSync(FICHERO, 'utf8');
    const r = aplicar(t);
    if (APLICAR && r.cambios) writeFileSync(FICHERO, r.texto, 'utf8');
    console.log(`${FICHERO}: ${r.cambios} líneas partidas${APLICAR ? ' (escrito)' : ''}`);
  } else {
    console.log('uso: node agents/herramientas/codemod-formato.mjs --fichero <f> [--aplicar]');
  }
}
