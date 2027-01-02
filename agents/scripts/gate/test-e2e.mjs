// test-e2e.mjs — pruebas e2e de `agents/tests/e2e` con cooldown POR ARCHIVO (x1440).
// Se corren de a uno (serial) como hacia `deno test` sin `--parallel`; cada archivo es su
// unidad de cooldown. La puerta `cooldown-puerta.mjs` se importa la primera: el atajo se
// rechaza con codigo 2 antes de correr nada.
import './cooldown-puerta.mjs';
import { join } from 'node:path';
import process from 'node:process';
import { denoTest, listarPruebas } from './deno-test.mjs';

const RAIZ = process.cwd();
const archivos = listarPruebas(join(RAIZ, 'agents', 'tests', 'e2e'));
console.log(`[test:e2e] ${archivos.length} archivos e2e`);
const code = await denoTest(archivos, { args: ['-A', '--no-check'], serial: true });
process.exit(code);
