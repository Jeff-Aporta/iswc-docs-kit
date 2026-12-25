# Runbook: texto doble codificado (mojibake) en un fichero

Qué pasa: un fichero escrito desde el shell en Windows (o con una herramienta que pasa el texto por
cp1252) sale con el texto **doble codificado**: cada vocal acentuada se ve como `Ã¡`, la enye como
`Ã±`, la em dash como `â€”`. El fichero sigue siendo **UTF-8 válido** (no es binario), así que la
herramienta que repara los trozos UTF-16 (`herramientas/reparar-codificacion.mjs` de dsh-agentes) **no lo
ve**: es otro fallo distinto.

Síntoma: el `git diff` enseña `pÃ¡rrafo` donde debería decir `párrafo`, y el `read` del fichero sale
con el texto roto. En los commits de este repo pasó con
`agents/tests/e2e/panda-pagina.test.ts` (24-dic-2026): el fichero estaba **doble** codificado (dos
vueltas de cp1252) y se deshizo con dos vueltas.

## Cuándo correrlo

- El `git diff` o el `read` enseñan `Ã¡`, `Ã­`, `Ã±`, `â€”`, `Â¿`…
- Un fichero que se acaba de escribir tiene acentos rotos y nadie los escribió así.

## Pasos (PC o VPS, idénticos)

1. **Ver si hay texto roto** (Node está en los dos nodos; el script va en una línea):
   ```bash
   node -e "
   const fs=require('fs'),path=require('path');
   const raiz=process.argv[1];
   const ext=/\.(ts|md|scss|html|json|mjs)$/;
   const rotos=[];
   const pasea=(d)=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){if(['node_modules','.git','dist'].includes(e.name))continue;const p=path.join(d,e.name);if(e.isDirectory())pasea(p);else if(ext.test(e.name)){const t=fs.readFileSync(p,'utf8');if(/[\u00c3][\u0080-\u00bf]|\u00e2\u20ac/.test(t))rotos.push(p);}}};
   pasea(raiz);
   console.log(rotos.join('\n')||'sin texto roto');
   " <carpeta>
   ```
   Verificación: la lista de ficheros con texto roto. Si sale `sin texto roto`, no hay nada que
   arreglar. (Con GNU grep: `grep -rlP '\xc3[\x80-\xbf]|\xe2\x80\xac' <carpeta>`.)
2. **Reparar** (el script deshace UNA vuelta de cp1252 por pasada; el fichero puede estar doble o triple
   codificado, así que se repite hasta que no queden marcas):
   ```bash
   node -e "
   const fs=require('fs');
   const ESPECIALES={'\u20ac':0x80,'\u201a':0x82,'\u0192':0x83,'\u201e':0x84,'\u2026':0x85,'\u2020':0x86,'\u2021':0x87,'\u02c6':0x88,'\u2030':0x89,'\u0160':0x8a,'\u2039':0x8b,'\u0152':0x8c,'\u017d':0x8e,'\u2018':0x91,'\u2019':0x92,'\u201c':0x93,'\u201d':0x94,'\u2022':0x95,'\u2013':0x96,'\u2014':0x97,'\u02dc':0x98,'\u2122':0x99,'\u0161':0x9a,'\u203a':0x9b,'\u0153':0x9c,'\u017e':0x9e,'\u0178':0x9f};
   const aBytes=(s)=>Buffer.from([...s].map(c=>{const code=c.codePointAt(0);return code<256?code:(ESPECIALES[c]??code&0xff);}));
   const p=process.argv[1];
   let t=fs.readFileSync(p,'utf8');
   for(let i=0;i<5 && /[\u00c3][\u0080-\u00bf]|\u00e2\u20ac/.test(t);i++){t=Buffer.from(aBytes(t)).toString('utf8');}
   fs.writeFileSync(p,t,'utf8');
   " <fichero>
   ```
   Verificación: el paso 1 ya no lista el fichero y el `git diff` solo enseña las líneas de texto
   (nada de bytes raros).
3. **Mirar el diff**: si el fichero mezclaba texto ya correcto con texto roto, el round trip global
   **daña** el correcto (ver «Errores»). En ese caso se reescribe el fichero entero con el texto
   bueno (el `write`/`edit` escriben UTF-8 bien).

## Errores

| Salida | Causa | Qué hacer |
| --- | --- | --- |
| El fichero sale con `ÃƒÂ` todavía | Estaba triple codificado | Repetir el paso 2 (el script ya da hasta 5 vueltas) |
| El texto correcto aparece roto después de reparar | El fichero mezclaba texto bueno y roto | Rehacer el fichero entero con el texto bueno (no el round trip) |
| El grep no lista nada y el `read` sigue roto | Es otro fallo (UTF-16, no doble cp1252) | Usar `reparar-codificacion.mjs` de dsh-agentes (repara UTF-16) |
| La lista del paso 1 incluye este mismo runbook | Trae los ejemplos del síntoma written a propósito | Dejarlo: es lo esperado |

## Lo que NO es este fallo

- **UTF-16 con BOM o con NUL entre letras**: lo repara `herramientas/reparar-codificacion.mjs`
  (dsh-agentes). El fichero es binario y el `read` enseña `E<NUL>l<NUL>`.
- **El texto con acentos que se ve bien**: no hay nada que reparar (a veces el `read` de la herramienta
  enseña el UTF-8 como si fuera latin1; se comprueba con `git diff`, que es la verdad).

## PC y VPS

El mismo comando en los dos nodos (Node está en los dos). El fichero se repara **en el nodo donde está
el worktree**; no se copia al otro nodo (el trabajo viaja por git).

Encargo: 9d789e9058ec
Plan: D:/VPS/transversales/iswc-full/base/is-webcomponents/agents/specs/PLAN-paletas-declarativas.md#fase-11
