# `vendor/` — lo único que NO se puede consumir por CDN

Este repo consume el kit `iswc-base` (`Jeff-Aporta/is-webcomponents`) **por CDN con pin por SHA**:

- el visor carga el kit del CDN (`index.html`, `view/`) con un SHA de 40 hex;
- las **herramientas** del kit (el gestor de pines) se corren **online**, desde el CDN y al SHA
  pineado: `deno task pin` → `agents/scripts/pin.ts` → la URL del bundle del kit. **No hay copia
  local** de ninguna herramienta.

Lo único que vive en esta carpeta es el **parcial SCSS del núcleo**
(`is-webcomponents/styles/_iswc-mixins.scss`), y está aquí porque **Sass no puede importar una
URL**: el `@use "iswc-mixins"` de las hojas del visor solo resuelve ficheros del disco. Por eso el
parcial se materializa al SHA pineado (inmutable) con `deno task vendor:scss`, que lo baja del CDN
(`https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha40>/src/styles/_mixins.scss`) y le
escribe la cabecera `@vendor` con el SHA de origen.

Reglas de esta carpeta:

- Es la **ÚNICA** carpeta `vendor` del repo: una app ISWC, un `vendor`.
- Aquí no se vendoriza nada más: lo que se pueda consumir por CDN, por CDN.
- La copia **no se edita a mano**: se cambia en el kit y se vuelve a descargar.
