#!/usr/bin/env node
// @ts-check
/**
 * formato.test.mjs — la regla de formato del autor (11-dic-2026) falla SOLA.
 *
 * Las TRES reglas que obligan a todo el código del ecosistema:
 *
 *   1. `una-sentencia-por-linea` — una línea, una sentencia.
 *   2. `un-type-por-linea` — cada tipo en su propia línea (no se reparte).
 *   3. `type-en-vez-de-interface` — `type`, nunca `interface`.
 *
 * Esta prueba llama a `analizarRepo(raíz)` y falla si hay UNA sola violación: cuando
 * alguien rompa una de las tres reglas, la puerta se pone roja sola.
 *
 * Se escribe en `.mjs` (y no en `.ts`) a propósito: las herramientas son Node puro, sin
 * dependencias, y así el typecheck de Deno/TypeScript del repo no las incluye.
 *
 * Se corre con: `node --test agents/herramientas/formato.test.mjs`
 * (la task `deno task formato` lo llama; el gate `deno task test:all` la incluye).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analizarRepo } from './check-formato.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

test('el repo cumple las tres reglas de formato del autor', () => {
  const { violaciones, ficheros } = analizarRepo(RAIZ);
  assert.ok(ficheros > 0, 'el detector no ha encontrado ficheros de código: algo va mal');
  const detalle = violaciones
    .map((v) => `  ${v.archivo}:${v.linea}  [${v.regla}] ${v.detalle}`)
    .join('\n');
  assert.equal(
    violaciones.length,
    0,
    `violaciones de formato (${violaciones.length}):\n${detalle}\n` +
      'Se arreglan con `node agents/herramientas/codemod-formato.mjs --repo . --aplicar` ' +
      'y `node agents/herramientas/tipos-formato.mjs --repo . --aplicar`.',
  );
});
