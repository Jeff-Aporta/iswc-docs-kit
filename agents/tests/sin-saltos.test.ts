/**
 * sin-saltos.test.ts — un salto es ROJO (PROFUNDA.md §7): ninguna prueba del repo se salta ni se ignora.
 * QUÉ: ningún fichero de `agents/tests/` usa `t.skip`, `test.skip`, `{ skip: … }`, `{ ignore: … }` ni `.only`.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const CARPETA = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const PROHIBIDO = new RegExp(["\\bt\\.skip\\(", "\\btest\\.(skip|only)\\(", "\\b(skip|ignore|only)\\s*:\\s*(true|[\x27\"`])"].join("|"));

test("ninguna prueba del repo se salta ni se ignora", () => {
  const malos: string[] = [];
  for (const nombre of readdirSync(CARPETA, { recursive: true }) as string[]) {
    if (!nombre.endsWith(".ts") || nombre.endsWith("sin-saltos.test.ts")) continue;
    const texto = readFileSync(join(CARPETA, nombre), "utf8");
    if (PROHIBIDO.test(texto)) malos.push(nombre);
  }
  assert.deepEqual(malos, []);
});
