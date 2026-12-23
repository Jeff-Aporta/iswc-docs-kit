# Auditoría: diagramas estáticos en la documentación de DER

Auditoría de solo lectura del encargo [PLAN-diagramas-estaticos](PLAN-diagramas-estaticos.md) (22-dic-2026) sobre DER `main` b73ba323
con iswc-docs-kit 97e1300d y iswc-data-kit 779b41f0. Comprobación: `grep` y un recorrido en Python sobre `docs/**/*.md` y, en el navegador (Edge, Playwright),
`docs/index.html` servido desde una copia de `docs/` idéntica a main.

| # | Punto | Resultado | Evidencia |
| --- | --- | --- | --- |
| 1 | 0 bloques vivos en DER | ✅ | 0 bloques ` ```iswc-flowchart/sequence/er/component-diagram/class ` en `docs/**/*.md`; 385 bloques ` ```iswc-figura ` (171 flowchart, 171 sequence, 23 component, 20 er) |
| 2 | Cada figura con sus tres archivos | ✅ | las 385 figuras tienen `.json`, `.svg` y `.png` en `adjuntos/diagramas/`, ninguno vacío, todas con `alt`; `docs-plugins.test.ts` lo vigila (`test:all` verde); 2.ª pasada del prerender: `convertidos=0 regenerados=0 intactos=385 errores=0` |
| 3 | Tres botones funcionando | ✅ | en las hojas ops-tks y com-notificaciones cada figura trae SVG, PNG e Interactivo con `target=_blank` y `rel=noopener`; SVG y PNG responden 200 y la imagen carga (`naturalWidth>0`); e2e `figura.test.ts` del docs-kit en verde |
| 4 | Visor por URL con cada tipo | ✅ | el enlace Interactivo (`view.html?kind=<tipo>&src=<json>`) abre y monta un SVG para er, component, flowchart y sequence (los 4 tipos que usa DER, sin errores de página); el data-kit tiene el e2e `visor-src.test.ts` con los 17 tipos |
| 5 | Consola limpia | ✅ | tras quitar el plugin data-kit de `docs/index.html` (0 `iswd-*` vivos) no hay 404 ni errores en las 3 hojas medidas; antes daba 404 de `broom.svg`, `database-cog.svg`, `dock-left.svg` y `dock-right.svg` (iconos del ui-kit sondeados en la base del data-kit) |
| 6 | Mejora de carga medida | ❌ | texto visible mejora (mediana de 3, ms antes → después: 3199 → 2149, 3545 → 2648, 3409 → 2422) pero con todas las figuras cargadas (peor caso, `loading=lazy` forzado a eager) tarda más (5066 → 8054, 4632 → 4999, 4581 → 5870). Con la carga perezosa real las figuras de más abajo no se piden hasta hacer scroll, pero esa mejora no se ha podido medir con la sonda actual. Pendiente: `dia-06-reparar-carga-total` |

## Hallazgos de infraestructura (no son de los diagramas)

- El mantenimiento del VPS (`/usr/local/bin/dsh-mantenimiento`, timer de 30 min) hace `kill -9` de todo `chrome.*--headless`, sin mirar si un gate tiene el candado `e2e.lock`: tira navegadores de pruebas en marcha y explica rojos intermitentes. En el VPS, Chromium y Edge de Playwright se cerraron solos varias veces durante la medición; por eso la medición se hizo en el PC.
- Los 404 de iconos vienen del sondeo de bases de `icon-loader` (ver `dia-06-reparar-iconos-404`).
