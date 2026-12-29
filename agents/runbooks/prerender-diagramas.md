# Runbook: prerender-diagramas

Convierte los bloques de diagrama vivos de una carpeta de `.md` en figuras estáticas (`json` + `svg` + `png` y un bloque
`iswc-figura`). Contrato y motivo: [PLAN-diagramas-estaticos](../specs/PLAN-diagramas-estaticos.md). El script es
`agents/scripts/prerender-diagramas.ts`; su prueba es `agents/tests/e2e/prerender-diagramas.test.ts`.

## Cuándo correrlo

- Se escribió o cambió un bloque ` ```iswc-flowchart `, ` ```iswc-sequence `, ` ```iswc-er `, ` ```iswc-component-diagram ` (o cualquiera de
  los 17 tipos del visor) en la documentación de un repo.
- Se editó a mano un `<id>.json` de `adjuntos/diagramas/` y hay que regenerar su SVG y PNG.
- Antes de publicar documentación: `--solo-revisar` falla si algún diagrama está sin convertir o desactualizado.

## Rutas

`<BAUL>` es la carpeta de trabajo del PC (la carpeta `VPS` del disco `D:`).

| PC | VPS |
| --- | --- |
| `<BAUL>/transversales/iswc-full/base/iswc-docs-kit` | `/root/work/transversales/iswc-full/base/iswc-docs-kit` |

Los pasos se corren desde esa carpeta.

## Pasos

1. Ejecuta: `deno run -A agents/scripts/prerender-diagramas.ts --carpeta <carpeta con los .md> --solo-revisar` (no escribe nada)
   - Verifica: código 0: todo está convertido, no hace falta seguir. Código distinto de 0: la lista dice qué falta.
   - Si falla: si el mensaje no es «falta o está desactualizado», búscalo en «Errores».
2. Ejecuta: `deno run -A agents/scripts/prerender-diagramas.ts --carpeta <carpeta con los .md>`
   - Verifica: la última línea dice `errores=0` y el código es 0.
   - Si falla: busca el mensaje en «Errores», corrige la fuente y repite una vez; si sigue, PARA y reporta la salida.
3. Ejecuta: repite la orden del paso 2
   - Verifica: dice `convertidos=0 regenerados=0`.
   - Si falla: la conversión no es estable: PARA y repórtalo.
4. Ejecuta: abre un `.png` de `adjuntos/diagramas/` por cada tipo de diagrama nuevo
   - Verifica: se lee entero, sin cortes ni textos encimados.
   - Si falla: corrige el `.json` y repite el paso 2.
5. Ejecuta: `git status --short`
   - Verifica: solo salen los `.md` convertidos y su carpeta `adjuntos/diagramas/`: eso es lo que se confirma.
   - Si falla: no confirmes nada más; restaura lo que no sea tuyo con `git checkout -- <archivo>`.

## Desde otro repo

Desde otro repo (por ejemplo DER) se corre el mismo script por URL al SHA de iswc-docs-kit: `deno run -A --no-check https://raw.githubusercontent.com/Jeff-Aporta/iswc-docs-kit/<sha>/agents/scripts/prerender-diagramas.ts --carpeta <dir> --kit=https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha40>/dist/cdn` (`--kit` es el núcleo con el que se renderiza; sin él se usa el pin del `index.html` de este repo).

## Qué produce

Por cada bloque, junto a su `.md`, en `adjuntos/diagramas/`: `<hoja>-<NN>.json` (la fuente, con la que se edita),
`<hoja>-<NN>.svg` (lleva `data-fuente`, el sha256 del json) y `<hoja>-<NN>.png`. El bloque del `.md` pasa a
` ```iswc-figura ` con `tipo`, `src`, `alt`, `ancho`, `alto` y, si la fence traía atributos (`diagram-style=paradigm …`), `atributos`.
El render lo pinta `<docs-book>` (ver [docs-book.md](../../src/js/components/docs/document/docs-book.md)).

## El SVG sale optimizado

El componente vivo mete en su SVG todo el CSS de su shadow root (tooltips, fichas, `@import` de Google Fonts, `@keyframes`) y repite `font-family`, `class` y `data-*` en cada elemento: ~25 KB de ruido por diagrama que, como `<img>`, el navegador no usa (como imagen no carga fuentes ni responde a eventos). Con 40 diagramas en una hoja eso pesaba ~1 MB. El script (`agents/scripts/svg-estilos.ts`) deja el SVG así:

- un solo `<style>` minificado, sin `@import`, sin reglas cuyo selector no coincide con ningún elemento, sin reglas ni `@keyframes` repetidos o sin uso;
- sin el `font-family` de cada `<text>` (lo dice la regla `svg text` una vez) y sin los `class` y `data-*` que ninguna regla usa;
- el atributo `data-opt="<versión>"` en la raíz: el formato vigente (`VERSION_SVG`). Un SVG de un formato anterior cuenta como desactualizado: la siguiente corrida lo regenera solo (sin tocar el json ni el PNG de más) y `--solo-revisar` lo avisa. Para cambiar el formato, subir `VERSION_SVG` y volver a correr el paso 2.

Medido en DER (com-notificaciones, 42 diagramas): 1 017 KB → 600 KB. En `<docs-book>` la figura ya va con `loading="lazy" decoding="async"`.

## Errores

| Salida | Causa | Qué hacer |
| --- | --- | --- |
| `el bloque iswc-… nº N no es JSON válido` | El cuerpo del bloque no parsea | Corregir el JSON del `.md` y repetir |
| `… no pintó ningún SVG` | El componente no montó (tipo con payload inválido o red caída hacia jsDelivr) | Abrir el JSON en el visor por URL, arreglarlo y repetir |
| `falta <src>` | Una figura apunta a un `.json` que no existe | Restaurar el archivo o quitar la figura |
| `…: falta o está desactualizado` (`--solo-revisar`) | Hay un bloque sin convertir o un json cambiado | Correr el paso 2 |

## Límites conocidos

- Las pestañas (`---` … `---` con fences que llevan `tab="…"`) se conservan: el `tab` pasa al bloque `iswc-figura` y `<docs-book>` las pinta como `<iswc-tab-group>`.
- Hace falta red hacia jsDelivr (el script carga el kit por su pin de `index.html`).

## Informe

```
RUNBOOK: prerender-diagramas
NODO: <PC|VPS>
PASOS: <n ok>/5
RESULTADO: <OK|FALLO>
DETALLE: convertidos=<n> regenerados=<n> intactos=<n> errores=<n>
```
