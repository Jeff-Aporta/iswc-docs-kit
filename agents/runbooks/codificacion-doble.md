# Runbook: texto doble codificado en un archivo

Un archivo escrito desde una consola de Windows, o con una herramienta que lee el UTF-8 como cp1252, sale con cada vocal
acentuada convertida en dos caracteres (el primero, U+00C3) y la raya convertida en tres (U+00E2, el signo del euro y otro).
Sigue siendo UTF-8 válido, así que `reparar-codificacion.mjs` de dsh-agentes, que repara UTF-16, no lo ve.

Guion: [`reparar-texto.mjs`](../scripts/runbooks/reparar-texto.mjs) · prueba: `agents/tests/quality/reparar-texto.test.ts`.

## Cuándo correrlo

- `git diff` enseña acentos rotos que nadie escribió así.

## Rutas

`<BAUL>` es la carpeta de trabajo del PC (la carpeta `VPS` del disco `D:`).

| PC | VPS |
| --- | --- |
| `<BAUL>/transversales/iswc-full/base/iswc-docs-kit` | `/root/work/transversales/iswc-full/base/iswc-docs-kit` |

Los pasos se corren desde esa carpeta. Repara en el equipo donde está el archivo: el trabajo viaja por git, no se copia.

## Pasos

1. Ejecuta: `node agents/scripts/runbooks/reparar-texto.mjs <carpeta>`
   - Verifica: dice `sin texto roto` (código 0: no hay nada que hacer) o lista los archivos (código 1).
   - Si falla: con código 2 la ruta no existe: corrígela y repite una vez.
2. Ejecuta: abre cada archivo de la lista y separa los que solo CITAN el síntoma, como ejemplo
   - Verifica: cada archivo que vas a reparar tiene texto roto de verdad.
   - Si falla: si no lo sabes, déjalo fuera: repararlo cambiaría el ejemplo.
3. Ejecuta: `node agents/scripts/runbooks/reparar-texto.mjs --aplicar <archivo>`, uno por uno; nunca sobre una carpeta entera
   - Verifica: dice `reparado <archivo>`.
   - Si falla: `a mano, líneas …` marca líneas que mezclan texto bueno y roto: reescríbelas con el texto correcto.
4. Ejecuta: `git diff <archivo>`
   - Verifica: solo cambian las líneas que estaban rotas.
   - Si falla: `git diff` manda sobre lo que enseñe la consola. Si cambió algo más, vuelve atrás con `git checkout -- <archivo>`, PARA y repórtalo.

## Lo que NO es este fallo

- UTF-16, con marca de orden o con un NUL entre letras: git lo trata como binario. Lo repara `reparar-codificacion.mjs`.
- Texto que solo se ve mal en la consola: `git diff` lo enseña bien.

## Informe

```
RUNBOOK: codificacion-doble
NODO: <PC|VPS>
PASOS: <n ok>/4
RESULTADO: <OK|FALLO>
DETALLE: <revisados> · <reparados> · <citas que no se tocan> · <a mano>
```
