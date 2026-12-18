// vendor-iswc-scss.ts — trae del NÚCLEO, AL PIN de este repo, los parciales SCSS que el plugin usa.
//
//   deno task vendor:scss
//
// El contrato de color (el mixin `variantes`) vive en el núcleo: este plugin NO lo vuelve a
// definir. Para compilarlo, el parcial del núcleo se copia vendorizada al pin (inmutable) a
// `src/vendor/is-webcomponents/styles/` y se consume con `@use "iswc-mixins" as core;`.
//
// La copia lleva un encabezado `@vendor` con el SHA: no se edita aquí, se cambia en el kit
// (`src/styles/_mixins.scss`) y se vuelve a descargar con `deno task vendor:scss`.
//
// Fuente: el CDN al SHA (lo normal) o el checkout local del kit AL MISMO pin (sin red: el
// contenido es el del commit exacto, no una copia).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const RAIZ = join(import.meta.dirname!, "..", "..");
const REPO = "Jeff-Aporta/is-webcomponents";
const CHECKOUTS: string[] = [
  process.env.ISWC_KIT_REPO,
  "/root/work/transversales/iswc-full/base/is-webcomponents",
  "D:/VPS/transversales/iswc-full/base/is-webcomponents",
].filter((x): x is string => Boolean(x));

/** `[origen en el kit, destino en src/vendor/is-webcomponents/styles/]`. */
const ARCHIVOS: [string, string][] = [["src/styles/_mixins.scss", "_iswc-mixins.scss"]];

/** Las mismas raíces que barre el guardián de pines: el pin del kit es único. */
const RAICES_PIN = ["index.html", "src", "docs", "view"];
const SALTAR = new Set(["node_modules", "vendor", "dist", ".git"]);
const EXT = /\.(html|ts|js|mjs|json|css|scss|md)$/;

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
  for (const r of RAICES_PIN) {
    const p = join(RAIZ, r);
    if (!existsSync(p)) continue;
    if (EXT.test(r)) salida.push(p);
    else camina(p);
  }
  return salida;
}

/** El SHA del núcleo al que este repo está pineado (uno solo: lo vigila el guardián de pines). */
export function pinDelKit(): string {
  const pines = new Set<string>();
  for (const f of archivos()) {
    const t = readFileSync(f, "utf8");
    for (const m of t.matchAll(/is-webcomponents@([0-9a-f]{40})/g)) pines.add(m[1]!);
  }
  if (pines.size !== 1) throw new Error(`vendor-iswc-scss: el repo pinea el kit con ${pines.size} SHA: ${[...pines].join(", ")}`);
  return [...pines][0]!;
}

/** El parcial en el checkout local del kit, al pin exacto (vacío si no está). */
function parcialLocal(sha: string, origen: string): string {
  for (const dir of CHECKOUTS) {
    try {
      const salida = execFileSync("git", ["-C", dir, "show", `${sha}:${origen}`], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
      if (typeof salida === "string" && salida) return salida;
    } catch {
      /* sin git o sin el checkout: se prueba el siguiente */
    }
  }
  return "";
}

const sha = pinDelKit();
const sello = new Date().toISOString();
for (const [origen, destino] of ARCHIVOS) {
  const url = `https://cdn.jsdelivr.net/gh/${REPO}@${sha}/${origen}`;
  let texto = "";
  try {
    const res = await fetch(url);
    if (res.ok) texto = await res.text();
  } catch {
    /* sin red: se va al checkout local */
  }
  if (!texto) texto = parcialLocal(sha, origen);
  if (!texto) throw new Error(`vendor-iswc-scss: no se pudo traer ${url} (sin red y sin checkout local del pin)`);
  const salida = join(RAIZ, "src", "vendor", "is-webcomponents", "styles", destino);
  mkdirSync(dirname(salida), { recursive: true });
  writeFileSync(salida, `// @vendor ${sello} ${REPO}@${sha} ${origen}\n// No editar: se cambia en el kit y se descarga con \`deno task vendor:scss\`.\n${texto}`, "utf8");
  console.log(`OK ${relative(RAIZ, salida).replace(/\\/g, "/")} <- ${REPO}@${sha.slice(0, 16)} ${origen}`);
}