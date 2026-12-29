# Runbook: medir el contraste de TODO el texto visible del visor

Cómo se mide que todo el texto de un visor (docs-book, docs-app, docs-minidoc) contrasta 4.5:1 con el
fondo **efectivo** que tiene debajo, en los cuatro casos de tema y Panda, y con la paleta puesta. La
prueba es `agents/tests/e2e/panda-pagina.test.ts`.

## Cuándo correrlo

- Se cambia un color, una superficie o un token de texto del visor (o del kit que pinta dentro de él).
- Se añade un componente nuevo al visor (una barra, un panel, un pie): su texto entra en la medida.
- Antes de publicar un cambio de estilos: la puerta se pone roja sola si algo se cae de 4.5:1.

## Rutas

`<BAUL>` es la carpeta de trabajo del PC (la carpeta `VPS` del disco `D:`).

| PC | VPS |
| --- | --- |
| `<BAUL>/transversales/iswc-full/base/iswc-docs-kit` | `/root/work/transversales/iswc-full/base/iswc-docs-kit` |

Los pasos se corren desde esa carpeta.

## Pasos

1. Ejecuta: si el cambio trae texto nuevo, añádelo a la hoja de prueba de `agents/tests/e2e/panda-pagina.test.ts`: párrafo, enlace, título de segundo nivel, código con un comentario y lista
   - Verifica: la hoja tiene todo lo que cambiaste.
   - Si falla: PARA: sin el texto en la hoja, la prueba no lo mide.
2. Ejecuta: `deno task build`
   - Verifica: sale con código 0.
   - Si falla: corrige el error de compilación que señale.
3. Ejecuta: `deno test -A --no-check agents/tests/e2e/panda-pagina.test.ts` (en el VPS, con `turno-pesado` delante)
   - Verifica: `0 failed`: ningún texto por debajo de 4.5:1 en las 3 paletas y las 4 combinaciones de tema y Panda.
   - Si falla: el mensaje dice el texto y su contraste: búscalo en «Errores». No bajes el 4.5.
4. Ejecuta: `deno test -A --no-check agents/tests/e2e/contraste-minidoc.test.ts`
   - Verifica: `0 failed`.
   - Si falla: igual que en el paso 3.
5. Ejecuta: `deno task test:all` (en el VPS, `turno-pesado deno task test:all`)
   - Verifica: `0 failed` y sin pruebas saltadas.
   - Si falla: corrige el código que señale, no la prueba.

## Lo que la prueba espera antes de medir

La paleta aplicada (`--iswc-brand-h` en el `<html>`), el párrafo pintado, el índice con entradas y el código con su
`.tok-comment`. Sin esa espera se miden los colores por defecto del kit y sale un falso rojo. La página lleva
`data-theme`, `data-palette`, `data-panda` y el bloque `data-iswc-plugin` (sin él no llega el `iswc-code`).

## Cómo se mide (las cuatro trampas)

1. **El fondo es el EFECTIVO**: hay que componer hacia arriba las capas de fondo (el color de fondo del
   elemento, el de sus ancestros y el de los hosts de los shadow roots), cruzando shadow roots por la
   ranura (`assignedSlot`): un elemento proyectado cuelga del `<slot>`, no de su padre en el DOM.
2. **La opacidad también cuenta**: el texto con el padre al 60 % se ve al 60 %. El color que se mide es el
   texto compuesto con su fondo usando la opacidad acumulada de los ancestros.
3. **Lo que solo existe para el lector de pantalla no se mide** (`.btn__sr-status`, `.sr-only`): está
   recortado (`clip: rect(0,0,0,0)`) y no se ve. Se excluye por la clase y por el `clip`.
4. **Un texto con `opacity: 0` o `visibility: hidden` tampoco se ve**: se filtra por `display`,
   `visibility` y `getClientRects()`.

## De dónde sale el color de cada cosa

| Qué | De dónde sale |
|---|---|
| El texto de la página | `--iswc-text-page` (el del núcleo, que con Panda se invierte con el fondo) |
| El enlace del markdown | `--md-render-link` (el visor lo pone a `--iswc-brand-text`: el color de marca PARA TEXTO, que el núcleo audita contra el fondo de la página en las 25 paletas) |
| El comentario del código | El `theme-config` que el visor pasa al bloque: `color-mix(in srgb, var(--iswc-code-fg) 72%, var(--iswc-code-bg))` (los tokens del propio `<iswc-code>`) |

El `--iswc-brand-text` del núcleo es `color-mix(in srgb, var(--iswc-color-brand) 45%, black)` en la
superficie clara y `hsl(from var(--iswc-color-brand) h s 76%)` en la oscura: los dos auditan ≥ 4.5:1
contra el fondo de su superficie (`palette-build.ts`, `CONTRAST_PAIRS`).

## La carrera del índice de la hoja

El render del kit (`iswc-md-render`) llega por CDN: puede no estar **definido** cuando el visor abre la
hoja. Tres cosas hay que hacer por eso (están en `docs-book.ts`):

- El markdown va en el **atributo** `value`, no en la propiedad: un elemento sin definición no tiene
  setter, así que la propiedad se quedaría en una propiedad suelta que el kit nunca lee.
- Los hooks (`renderers`) se aplican cuando el tag llega, no antes.
- Al vigilar el render para repintar el índice, hay que **comprobar si los encabezados ya están
  pintados**: si ya están, el observador no verá ninguna mutación (la pintura fue antes) y el índice se
  quedaría vacío para siempre.

## Errores

| Salida | Causa | Qué hacer |
|---|---|---|
| Falla con los colores por defecto del kit | Se midió antes de que cargara la hoja de estilos de la paleta | Espera a `--iswc-brand-h` (ver arriba) |
| Falla solo el comentario del código | El preset claro del ui-kit (`iswc-ui-kit/src/js/components/iswu/code/utils/code-theme.ts`, `light.comment`) no llega a 4.5:1 sobre su fondo | El visor le pasa su propio `theme-config` (arriba); el ui-kit debe arreglar su preset |
| El índice de la hoja sale vacío | La carrera del render (arriba) | Los tres puntos de `docs-book.ts` |

## Informe

```
RUNBOOK: contraste-visor
NODO: <PC|VPS>
PASOS: <n ok>/5
RESULTADO: <OK|FALLO>
DETALLE: <casos> · <textos por debajo de 4.5:1> · <peor contraste>
```
