// vendor-iswc-tools.mjs — descarga herramientas transversales de is-webcomponents
// (iswc) fijadas por SHA y las deja como copia vendor en este repo.
//
//   deno task vendor:iswc           # checkout local de iswc si existe; si no, SHA fijado abajo
//   deno task vendor:iswc <sha>    # otro commit de iswc (SHA completo), siempre desde la red
//   deno task vendor:iswc --remoto  # ignora el checkout local y usa el SHA fijado
//
// La copia lleva un encabezado `@vendor` con el SHA: no se edita aqui, se
// cambia en el kit (`src/vendor-distributions/…`) y se vuelve a descargar.
// El texto se toma de la FUENTE del kit (raw por SHA, que es inmutable) y, si
// no responde, del `dist/cdn/` publicado en ese SHA.
//
// Solo se vendoriza lo que este repo USA (una sola implementacion): el resto
// de herramientas del kit se deja en el kit.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";

const REPO = "Jeff-Aporta/is-webcomponents";
const LOCAL_ISWC = process.env.ISWC_LOCAL ?? "C:/ContaPyme/Personal/apps/is-webcomponents";
const argSha = process.argv.slice(2).find((a) => /^[0-9a-f]{40}$/i.test(a));
const remoto = process.argv.includes("--remoto") || !!argSha;
const SHA = argSha ?? "eab3227d6a0666bcb2c1f053901c14effb02ca13";
/** `[destino en src/vendor/is-webcomponents/, ruta de la herramienta en el kit]`. */
const ARCHIVOS = [["tools/pin-update.mjs", "vendor-distributions/shared/tools/pin-update.mjs"]];

/** `{ sha, dirty }` del checkout local de iswc, o `null` si no existe o no es git. */
function localIswc(origen) {
    if (remoto || !existsSync(join(LOCAL_ISWC, origen))) return null;
    try {
        const git = (...a) => execFileSync("git", ["-C", LOCAL_ISWC, ...a], { encoding: "utf8" }).trim();
        return { sha: git("rev-parse", "HEAD"), dirty: git("status", "--porcelain", "--", origen).length > 0 };
    } catch {
        return null;
    }
}

for (const [rel, herramienta] of ARCHIVOS) {
    const origen = `src/${herramienta}`;
    const local = localIswc(origen);
    let texto, etiqueta;
    if (local) {
        texto = readFileSync(join(LOCAL_ISWC, origen), "utf8");
        etiqueta = `${local.sha}${local.dirty ? "+dirty" : ""}`;
    } else {
        const urls = [
            `https://raw.githubusercontent.com/${REPO}/${SHA}/${origen}`,
            `https://cdn.jsdelivr.net/gh/${REPO}@${SHA}/dist/cdn/${herramienta}`,
        ];
        for (const url of urls) {
            const res = await fetch(url);
            if (res.ok) {
                texto = await res.text();
                break;
            }
            await res.body?.cancel();
        }
        if (texto === undefined) throw new Error(`vendor-iswc: ${herramienta} no responde en ${urls.join(" ni en ")}`);
        etiqueta = SHA;
    }
    const header = `// @vendor is-webcomponents@${etiqueta} dist/cdn/${herramienta}\n// No editar: se cambia en iswc y se descarga con \`deno task vendor:iswc\`.\n`;
    const destino = join("src", "vendor", "is-webcomponents", rel);
    mkdirSync(dirname(destino), { recursive: true });
    writeFileSync(destino, header + texto, "utf8");
    console.log(`OK ${destino} <- is-webcomponents@${etiqueta.slice(0, 16)} ${origen} (${local ? "checkout local" : "red"})`);
}
