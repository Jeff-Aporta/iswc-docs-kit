// pin.ts — corre la herramienta de PINES del kit (`iswc-base`) desde el CDN, al SHA pineado de este repo.
//
//   deno task pin                    # inventario de pines (sale 1 si hay pines heterogéneos o refs mutables)
//   deno task pin --nuevo=ultimo    # actualiza los pines del repo al último SHA publicado por el kit
//
// La herramienta NO se vendoriza: el kit la publica como bundle autocontenido
// (`dist/cdn/vendor-distributions/shared/tools/pin-update.mjs`) y Deno la corre desde la URL, con el
// SHA que este repo ya tiene pineado (una sola fuente de verdad: los ficheros que cargan el kit).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const RAIZ = join(import.meta.dirname!, "..", "..");
const REPO_KIT = "Jeff-Aporta/is-webcomponents";
/** Las mismas raíces que barre la herramienta del kit (donde vive el pin del kit). */
const RAICES = ["index.html", "src", "docs", "view"];
const SALTAR = new Set(["node_modules", "vendor", "dist", ".git"]);
const EXT = /\.(html|ts|js|mjs|json|css|scss|md)$/;
const RE_PIN = /is-webcomponents@([0-9a-f]{40})/g;

/** Los ficheros de las raíces del pin (fichero o carpeta), saltando `vendor/`, `dist/` y `node_modules/`. */
function archivos(): string[] {
  const salida: string[] = [];
  const camina = (p: string): void => {
    if (!existsSync(p)) return;
    for (const e of readdirSync(p, { withFileTypes: true })) {
      const q = join(p, e.name);
      if (e.isDirectory()) {
        if (SALTAR.has(e.name)) continue;
        camina(q);
        continue;
      }
      if (EXT.test(e.name)) salida.push(q);
    }
  };
  for (const r of RAICES) {
    const p = join(RAIZ, r);
    if (!existsSync(p)) continue;
    if (EXT.test(r)) {
      salida.push(p);
      continue;
    }
    camina(p);
  }
  return salida;
}

/** El SHA con el que este repo carga el kit: uno solo (si hay varios, hay que arreglarlos antes). */
function pinDelKit(): string {
  const pines = new Set<string>();
  for (const f of archivos()) {
    for (const m of readFileSync(f, "utf8").matchAll(RE_PIN)) pines.add(m[1]!);
  }
  if (pines.size !== 1) {
    const donde = [...pines].map((s) => s.slice(0, 12)).join(", ");
    throw new Error(`pin: el repo pinea el kit con ${pines.size} SHA (${donde || "ninguno"}): hay que dejarlos en uno`);
  }
  return [...pines][0]!;
}

const sha = pinDelKit();
const url = `https://cdn.jsdelivr.net/gh/${REPO_KIT}@${sha}/dist/cdn/vendor-distributions/shared/tools/pin-update.mjs`;
console.log(`[pin] herramienta del kit por CDN: ${url}`);
const proceso = new Deno.Command(Deno.execPath(), {
  args: ["run", "-A", "--no-check", url, `--raices=${RAICES.join(",")}`, ...Deno.args],
  stdin: "inherit",
  stdout: "inherit",
  stderr: "inherit",
}).spawn();
const codigo = await proceso.status;
console.log(`[pin] herramienta del kit: salida ${codigo.code}`);
if (codigo.code !== 0) {
  console.error(`[pin] FALLO (${codigo.code}) en ${relative(RAIZ, join(RAIZ, "deno.json"))} → pines del kit`);
}
Deno.exit(codigo.code);
