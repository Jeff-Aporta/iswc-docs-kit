// src/assets/dl.js — íconos de iswc-docs-kit: SOLO configuración de rutas (`deno task icons`).
// Baja a src/assets/iconify/<set>/<nombre>.svg los íconos que usa el plugin, poda los que ya nadie usa y escribe
// `src/assets/iconify/icons.json` (el índice de ids que lee el icon-loader: pide cada ícono a la base que lo lista, sin sondear).
// Herramienta ONLINE del kit, fijada por SHA (un pin inmutable: Deno la cachea sin --reload).
import { descargarIconos } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@e0c959e219d9537a88a1e781ee5810442c65b085/dist/cdn/vendor-distributions/client/tools/download-iconify.mjs';

await descargarIconos({
  // La raíz del repo: el fichero vive en `src/assets/` (los assets van dentro de `src/`).
  raiz: new URL('../..', import.meta.url),
  // La salida (los SVG) es `src/assets/iconify/`.
  salida: 'src/assets',
  roots: ['index.html', 'src', 'view'],
});
