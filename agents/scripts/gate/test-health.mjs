// test-health.mjs — pruebas de salud: TODO `agents/tests/` menos `agents/tests/e2e` (eso lo
// corre `test-e2e.mjs`). Cooldown POR ARCHIVO (x1440): un archivo verde hace poco no se repite;
// un rojo se reintenta de a uno y corre siempre. La puerta `cooldown-puerta.mjs` se importa la
// primera: si alguien intenta saltarse el cooldown, sale con codigo 2 antes de correr nada.
import './cooldown-puerta.mjs';
import { join } from 'node:path';
import process from 'node:process';
import { denoTest, listarPruebas } from './deno-test.mjs';

const RAIZ = process.cwd();
const archivos = listarPruebas(join(RAIZ, 'agents', 'tests'), ['e2e']);
console.log(`[test:health] ${archivos.length} archivos de prueba (sin e2e)`);
const code = await denoTest(archivos, { args: ['-A', '--no-check'] });
process.exit(code);
