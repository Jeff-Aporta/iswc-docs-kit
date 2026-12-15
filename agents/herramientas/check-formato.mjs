#!/usr/bin/env node
// @ts-check
/**
 * Chequeo de las REGLAS DE FORMATO del autor (11-dic-2026), las tres primeras, que son las
 * obligatorias para TODO el código del ecosistema (`ts`, `js`, `mjs`):
 *
 *   1. `una-sentencia-por-linea` — una línea, una sentencia (la más importante).
 *   2. `un-type-por-linea` — un tipo por línea: cada declaración de tipo en su propia línea
 *      (y un tipo no se reparte en varias líneas).
 *   3. `type-en-vez-de-interface` — `type`, nunca `interface`.
 *
 * Fuente de las reglas: `ESTANDARES-FORMATO.md` (repo `dsh-agentes`). Sin dependencias: solo Node.
 *
 * Uso:
 *   node check-formato.mjs                       # barre D:/VPS (PC) o /root/work (VPS)
 *   node check-formato.mjs --raiz /root/work
 *   node check-formato.mjs --repo /root/work/projs/crm
 *   node check-formato.mjs --json
 *   node check-formato.mjs --salida informe.md   # escribe el informe (markdown)
 *
 * Salida: 0 si no hay violaciones; 1 si hay alguna. Cada violation se reporta como
 * `archivo:línea` (con la regla y el detalle).
 *
 * Como librería (lo usan las pruebas de cada repo):
 *   import { analizarRepo, analizarArchivo } from "./herramientas/check-formato.mjs";
 */

import { readdirSync, readFileSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, basename, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ES_MODULO = !process.argv[1] || fileURLToPath(import.meta.url) !== process.argv[1];

/** Carpetas que no se barren: código ajeno (vendor, node_modules, artefactos). */
const SALTAR = new Set([
  'node_modules', '.git', 'dist', 'vendor', 'build', 'coverage', '.deno', '.tmp',
  '_cuarentena-2026-12-05', 'WT', '_apartados', 'out', '.cache',
]);

/** Extensiones que se barren. */
const EXTENSIONES = new Set(['.ts', '.tsx', '.mts', '.js', '.mjs', '.cjs']);

/**
 * Quita de una línea lo que no es código (comentarios y cadenas), para que los detectores
 * no se-tripen con un `;` dentro de un texto.
 *
 * @param {string} linea
 * @returns {string} La línea con los comentarios y las cadenas enmascarados (misma longitud).
 */
const REGEX_PERMITIDA_ANTES = new Set(['(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '+', '-', '*', '%', '^', '~', '>', '<', '`']);
const PALABRAS_ANTES_DE_REGEX = new Set(['return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'instanceof', 'else', 'do', 'await', 'yield', 'throw']);

/**
 * ¿Hay una `/` que CIERRE un regex en el resto de la línea? Sin ella, el `/` de una
 * división (`size / 2`) se tomaba por el inicio de un regex y enmascaraba el resto
 * de la línea (y hasta la siguiente línea): falsos positivos de sobra.
 *
 * @param {string} linea
 * @param {number} desde - Índice del `/` que abre el regex.
 * @returns {boolean}
 */
export function cierraRegex(linea, desde) {
  let cita = '';
  for (let k = desde + 1; k < linea.length; k++) {
    const c = linea[k];
    if (cita) {
      if (c === cita) cita = '';
      continue;
    }
    if (c === '\\') {
      k++;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      cita = c;
      continue;
    }
    if (c === '/') return true;
  }
  return false;
}

/**
 * Un marco del enmascarado: en qué está la línea ahora mismo.
 * @typedef {{tipo: 'codigo'|'cadena'|'plantilla'|'interp'|'bloque', cita?: string, depth?: number}} Marco
 */

/**
 * Enmascara una línea. El estado se mantiene entre líneas (un comentario de bloque, una
 * plantilla o un regex pueden cruzar líneas).
 *
 * Las PLANTILLAS ANIDADAS se respetan: dentro de `${ … }` el enmascarado vuelve a
 * leer código (con sus cadenas y sus plantillas), y solo al cerrarse la interpolación
 * se vuelve a la plantilla. Sin esto, un `` `… ${x(`…`)} …` `` se rompía y las
 * reglas veían código donde solo hay texto.
 *
 * @param {string} linea - La línea original.
 * @param {{pila: Marco[]}} estado - El estado que viene de la línea anterior.
 * @returns {string} La línea enmascarada (MISMA longitud que la original).
 */
export function enmascararLinea(linea, estado) {
  let out = '';
  let i = 0;
  /** @type {string} */
  let ultimoChar = '';
  /** @type {string} */
  let ultimaPalabra = '';
  const apoda = (/** @type {string} */ c) => {
    if (/[A-Za-z0-9_$]/.test(c)) ultimaPalabra += c;
    else ultimaPalabra = '';
    if (c !== ' ' && c !== '\t') ultimoChar = c;
  };
  const pila = estado.pila;
  while (i < linea.length) {
    const c = linea[i];
    const s = linea[i + 1];
    const marco = pila[pila.length - 1];
    const tipo = marco ? marco.tipo : 'codigo';
    // 1) Dentro de una cadena (o interpolación) que cruza líneas.
    if (tipo === 'cadena') {
      if (c === '\\') {
        out += '  ';
        i += 2;
        continue;
      }
      if (c === marco.cita) {
        out += ' ';
        i++;
        pila.pop();
        apoda(c);
        continue;
      }
      out += ' ';
      i++;
      continue;
    }
    // 2) Dentro de una plantilla.
    if (tipo === 'plantilla') {
      if (c === '\\') {
        out += '  ';
        i += 2;
        continue;
      }
      if (c === '`') {
        out += ' ';
        i++;
        pila.pop();
        apoda(c);
        continue;
      }
      if (c === '$' && s === '{') {
        out += '  ';
        i += 2;
        pila.push({ tipo: 'interp', depth: 0 });
        continue;
      }
      out += ' ';
      i++;
      continue;
    }
    // 3) Dentro de una interpolación `${ … }`: código normal (con sus cadenas).
    if (tipo === 'interp') {
      if (c === '{') {
        marco.depth = (marco.depth ?? 0) + 1;
        out += c;
        apoda(c);
        i++;
        continue;
      }
      if (c === '}') {
        if ((marco.depth ?? 0) === 0) {
          out += ' ';
          i++;
          pila.pop();
          continue;
        }
        marco.depth = (marco.depth ?? 0) - 1;
        out += c;
        apoda(c);
        i++;
        continue;
      }
      if (c === '"' || c === "'") {
        out += ' ';
        i++;
        pila.push({ tipo: 'cadena', cita: c });
        continue;
      }
      if (c === '`') {
        out += ' ';
        i++;
        pila.push({ tipo: 'plantilla' });
        continue;
      }
      if (c === '/' && s === '/') {
        out += ' '.repeat(linea.length - i);
        break;
      }
      if (c === '/' && s === '*') {
        out += '  ';
        i += 2;
        pila.push({ tipo: 'bloque' });
        continue;
      }
      if (c === '/' && (ultimoChar === '' || REGEX_PERMITIDA_ANTES.has(ultimoChar) || PALABRAS_ANTES_DE_REGEX.has(ultimaPalabra)) ) {
        out += ' ';
        i++;
        let cerrado = false;
        while (i < linea.length) {
          const rc = linea[i];
          if (rc === '\\') {
            out += '  ';
            i += 2;
            continue;
          }
          if (rc === '/') {
            out += ' ';
            i++;
            cerrado = true;
            break;
          }
          if (rc === '[') {
            out += ' ';
            i++;
            while (i < linea.length && linea[i] !== ']') {
              if (linea[i] === '\\') {
                out += '  ';
                i += 2;
                continue;
              }
              out += ' ';
              i++;
            }
            if (i < linea.length) {
              out += ' ';
              i++;
            }
            continue;
          }
          out += ' ';
          i++;
        }
        if (!cerrado) pila.push({ tipo: 'cadena', cita: '/' });
        apoda('/');
        continue;
      }
      out += c;
      apoda(c);
      i++;
      continue;
    }
    // 4) Dentro de un comentario de bloque.
    if (tipo === 'bloque') {
      if (c === '*' && s === '/') {
        out += '  ';
        i += 2;
        pila.pop();
        continue;
      }
      out += ' ';
      i++;
      continue;
    }
    // 5) Comentario de línea: el resto de la línea es comentario.
    if (c === '/' && s === '/') {
      out += ' '.repeat(linea.length - i);
      break;
    }
    // 6) Comentario de bloque.
    if (c === '/' && s === '*') {
      out += '  ';
      i += 2;
      pila.push({ tipo: 'bloque' });
      continue;
    }
    // 7) Expresión regular: hasta la `/` que la cierra (salvo escapes).
    if (c === '/' && (ultimoChar === '' || REGEX_PERMITIDA_ANTES.has(ultimoChar) || PALABRAS_ANTES_DE_REGEX.has(ultimaPalabra)) ) {
      out += ' ';
      i++;
      let cerrado = false;
      while (i < linea.length) {
        const rc = linea[i];
        if (rc === '\\') {
          out += '  ';
          i += 2;
          continue;
        }
        if (rc === '/') {
          out += ' ';
          i++;
          cerrado = true;
          break;
        }
        if (rc === '[') {
          out += ' ';
          i++;
          while (i < linea.length && linea[i] !== ']') {
            if (linea[i] === '\\') {
              out += '  ';
              i += 2;
              continue;
            }
            out += ' ';
            i++;
          }
          if (i < linea.length) {
            out += ' ';
            i++;
          }
          continue;
        }
        out += ' ';
        i++;
      }
      if (!cerrado) pila.push({ tipo: 'cadena', cita: '/' });
      apoda('/');
      continue;
    }
    // 8) Cadena o plantilla.
    if (c === '"' || c === "'") {
      out += ' ';
      i++;
      pila.push({ tipo: 'cadena', cita: c });
      apoda(c);
      continue;
    }
    if (c === '`') {
      out += ' ';
      i++;
      pila.push({ tipo: 'plantilla' });
      apoda(c);
      continue;
    }
    out += c;
    apoda(c);
    i++;
  }
  return out;
}

/**
 * Enmascara un fichero entero (o un bloque de líneas).
 *
 * @param {string[]} lineas
 * @returns {string[]} Las líneas enmascaradas (misma longitud, una a una).
 */
export function enmascararLineas(lineas) {
  /** @type {{pila: Marco[]}} */
  const estado = { pila: [] };
  return lineas.map((l) => enmascararLinea(l, estado));
}
/**
 * Una declaración de tipo: `type X = …` o `interface X …` (con `export`/`declare` opcionales).
 * Solo cuenta una DECLARACIÓN de tipo: el `type` va al principio de la sentencia (con `export`
 * o `declare` opcionales). Un `type` dentro de un `import { type X }` o de un `export { type X }`
 * NO es una declaración (por eso el `{` no vale como contexto previo).
 * @param {string} codigo
 */
const RE_DECL_TIPO = /(?:^|[;}])[ \t]*(?:export[ \t]+)?(?:declare[ \t]+)?(type|interface)[ \t]+([A-Za-z_$][\w$]*)(?![\w$])(?!\s*[,}])/g;

/**
 * ¿La declaración de tipo que empieza en `desde` se reparte en varias líneas?
 *
 * Un tipo se abre con `{` y se cierra con `}`: si al final de la línea de la declaración
 * la llave sigue abierta, el tipo continúa en la línea siguiente (violación). Si no hay
 * llaves, la unión/intersección sigue en la línea siguiente cuando la línea termina en
 * `&` o `|` (violación) o sin `;` final (violación).
 *
 * @param {string} codigo - La línea ENMASCARADA (misma longitud que la original).
 * @param {number} desde - Índice donde empieza la declaración (justo tras el nombre).
 * @returns {boolean}
 */
export function tipoRepartido(codigo, desde) {
  let i = desde;
  // salta los genéricos `<…>`
  if (codigo[i] === '<') {
    let nivel = 0;
    for (; i < codigo.length; i++) {
      if (codigo[i] === '<') nivel++;
      else if (codigo[i] === '>') {
        nivel--;
        if (nivel === 0) {
          i++;
          break;
        }
      }
    }
  }
  // busca la primera llave del cuerpo del tipo
  let nivel = 0;
  let abre = -1;
  for (; i < codigo.length; i++) {
    const c = codigo[i];
    if (c === '{') {
      if (abre < 0) abre = i;
      nivel++;
    } else if (c === '}') {
      nivel--;
      if (nivel === 0) return false;
    } else if (c === ';' && abre < 0) {
      // alias sin llaves que acaba en esta línea: no se reparte
      return false;
    }
  }
  if (abre >= 0) return true;
  // sin llaves: la unión/intersección sigue si la línea acaba en `&` o `|` (o sin `;`)
  const cola = codigo.slice(desde).trimEnd();
  if (!cola) return false;
  if (/[&|]$/.test(cola)) return true;
  return !cola.endsWith(';');
}

/** Palabras que abren un BLOQUE (no un literal de objeto). */
const PALABRAS_BLOQUE = new Set(['else', 'try', 'catch', 'finally', 'do', 'class', 'enum', 'namespace', 'switch', 'function', 'constructor']);
/** Palabras que abren un LITERAL DE OBJETO. */
const PALABRAS_OBJETO = new Set(['return', 'typeof', 'of', 'in', 'new', 'await', 'yield', 'delete', 'void', 'instanceof', 'case', 'as', 'satisfies']);

/**
 * ¿Qué es la llave que se abre en la posición `i` del texto enmascarado: un BLOQUE o un
 * LITERAL DE OBJETO? Se mira lo que la precede (el `)` de un `if (…) {`, el `=>` de una
 * flecha, el `=` de una asignación, la `,` de un argumento…).
 *
 * @param {string} texto - El texto ENMASCARADO (todo el fichero, unido por `\n`).
 * @param {number} i - Índice de la llave.
 * @returns {'blk'|'obj'}
 */
export function contextoLlave(texto, i) {
  let j = i - 1;
  while (j >= 0 && /\s/.test(texto[j])) j--;
  if (j < 0) return 'blk';
  if (texto.slice(Math.max(0, j - 1), j + 1) === '=>') return 'blk';
  const c = texto[j];
  if (c === ')') return 'blk';
  if ('=(,:[|&<>?'.includes(c)) return 'obj';
  let k = j;
  while (k >= 0 && /[A-Za-z0-9_$]/.test(texto[k])) k--;
  const palabra = texto.slice(k + 1, j + 1);
  if (PALABRAS_BLOQUE.has(palabra)) return 'blk';
  if (PALABRAS_OBJETO.has(palabra)) return 'obj';
  return 'blk';
}

/**
 * ¿Lo que queda tras un `;` es OTRA sentencia en la misma línea?
 * Solo los cierres (`}`, `)`, `]`) y el terminador (`;`) pueden quedar: si queda código, hay
 * dos sentencias en la línea.
 *
 * @param {string} resto - Lo que queda de la línea (enmascarado), tras el `;`.
 * @returns {boolean}
 */
export function quedaOtraSentencia(resto) {
  let t = resto.trim();
  t = t.replace(/^[}\])]+/, '');
  t = t.replace(/[;,\s]+$/, '');
  return t.trim().length > 0;
}

/**
 * Detecta la REGLA 1 (una sentencia por línea) en un fichero enmascarado.
 *
 * Recorre el fichero entero (el enmascarado mantiene el estado entre líneas) y sabe
 * distinguir un BLOQUE de un LITERAL DE OBJETO: el `;` de un campo de un objeto no es una
 * sentencia, el `;` de un bloque sí.
 *
 * @param {string[]} codigoLineas - Las líneas ENMASCARADAS.
 * @returns {number[]} Los números de línea (1-based) con dos sentencias en la misma línea.
 */
export function lineasConDosSentencias(codigoLineas) {
  const texto = codigoLineas.join('\n');
  /** @type {('blk'|'obj')[]} */
  const pila = [];
  let paren = 0;
  let linea = 1;
  /** @type {number[]} */
  const malas = [];
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (c === '\n') {
      linea++;
      continue;
    }
    if (c === '(' || c === '[') {
      paren++;
      continue;
    }
    if (c === ')' || c === ']') {
      paren = Math.max(0, paren - 1);
      continue;
    }
    if (c === '{') {
      pila.push(contextoLlave(texto, i));
      continue;
    }
    if (c === '}') {
      if (pila.length) pila.pop();
      continue;
    }
    if (c !== ';') continue;
    const nivel = pila.length ? pila[pila.length - 1] : 'stmt';
    if (paren !== 0) continue;
    if (nivel === 'obj') continue;
    const fin = texto.indexOf('\n', i);
    const resto = texto.slice(i + 1, fin === -1 ? texto.length : fin);
    if (quedaOtraSentencia(resto)) malas.push(linea);
  }
  return [...new Set(malas)];
}

/**
 * Analiza UN fichero y devuelve sus violaciones de formato.
 *
 * @param {string} ruta - Ruta del fichero.
 * @param {string} [raiz] - Raíz para las rutas relativas del informe.
 * @returns {{regla: string, archivo: string, linea: number, detalle: string}[]}
 */
export function analizarArchivo(ruta, raiz = process.cwd()) {
  /** @type {{regla: string, archivo: string, linea: number, detalle: string}[]} */
  const out = [];
  let texto;
  try {
    texto = readFileSync(ruta, 'utf8');
  } catch {
    return out;
  }
  // El shebang se ENMASCARA (no se quita): si se quita, los números de línea se descuadran.
  if (texto.startsWith('#!')) texto = ' '.repeat(texto.indexOf('\n')) + texto.slice(texto.indexOf('\n'));
  const lineas = texto.split(/\r?\n/);
  const archivo = relative(raiz, ruta).split(sep).join('/');
  // El enmascarado mantiene el estado entre líneas (un comentario de bloque o una plantilla
  // de texto empieza en una línea y sigue en la siguiente).
  /** @type {string[]} */
  const codigoLineas = enmascararLineas(lineas);

  // ---- Regla 1: una sentencia por línea -----------------------------------------------
  for (const n of lineasConDosSentencias(codigoLineas)) {
    out.push({
      regla: 'una-sentencia-por-linea',
      archivo,
      linea: n,
      detalle: 'dos sentencias en la misma línea',
    });
  }

  // ---- Reglas 2 y 3: tipos ------------------------------------------------------------
  // Estado: dentro de una declaración de tipo (`tipoAbierto`), para saber si el tipo se
  // reparte en varias líneas y si hay dos tipos en la misma línea.
  let enTipo = null;
  /** @type {{linea: number, tipos: number}[]} */
  const lineasTipo = [];
  for (let n = 0; n < lineas.length; n++) {
    const codigo = codigoLineas[n];
    if (codigo.length !== lineas[n].length) continue;
    let tiposEnLinea = 0;
    RE_DECL_TIPO.lastIndex = 0;
    let m;
    while ((m = RE_DECL_TIPO.exec(codigo)) !== null) {
      tiposEnLinea++;
      const palabra = m[1];
      const nombre = m[2];
      if (palabra === 'interface') {
        out.push({
          regla: 'type-en-vez-de-interface',
          archivo,
          linea: n + 1,
          detalle: `interface ${nombre} (se usa type ${nombre})`,
        });
      }
      if (tipoRepartido(codigo, m.index + m[0].length)) {
        out.push({
          regla: 'un-type-por-linea',
          archivo,
          linea: n + 1,
          detalle: 'el tipo se reparte en varias líneas (un type por línea)',
        });
      }
    }
    if (tiposEnLinea > 1) {
      out.push({
        regla: 'un-type-por-linea',
        archivo,
        linea: n + 1,
        detalle: `${tiposEnLinea} declaraciones de tipo en la misma línea`,
      });
    }
    lineasTipo.push({ linea: n + 1, tipos: tiposEnLinea });
  }

  return out;
}

/**
 * Lista los ficheros de código de un repo (los `.ts`/`.js`/`.mjs`).
 * @param {string} dir
 * @param {string[]} [acc]
 * @returns {string[]}
 */
export function ficherosCodigo(dir, acc = []) {
  let es;
  try {
    es = readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const e of es) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (SALTAR.has(e.name) || e.name.startsWith('.')) continue;
      if (existsSync(join(p, '.git'))) continue;
      ficherosCodigo(p, acc);
    } else if (EXTENSIONES.has(e.name.slice(e.name.lastIndexOf('.'))) && !e.name.endsWith('.d.ts')) {
      acc.push(p);
    }
  }
  return acc;
}

/**
 * Analiza UN repo entero.
 *
 * @param {string} repo - Carpeta del repo.
 * @returns {{repo: string, ficheros: number, violaciones: {regla: string, archivo: string, linea: number, detalle: string}[]}}
 */
export function analizarRepo(repo) {
  const ficheros = ficherosCodigo(repo);
  /** @type {{regla: string, archivo: string, linea: number, detalle: string}[]} */
  const violaciones = [];
  for (const f of ficheros) {
    try {
      if (statSync(f).size > 4e6) continue;
    } catch {
      continue;
    }
    violaciones.push(...analizarArchivo(f, repo));
  }
  return { repo: repo.split(sep).join('/'), ficheros: ficheros.length, violaciones };
}

/**
 * Repos de una base (carpetas con `.git`), sin los apartados ni los worktrees.
 * @param {string} dir
 * @param {number} [prof]
 * @param {string[]} [acc]
 * @returns {string[]}
 */
export function repos(dir, prof = 4, acc = []) {
  if (prof < 0) return acc;
  let es;
  try {
    es = readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  if (es.some((e) => e.name === '.git')) acc.push(dir);
  for (const e of es) {
    if (!e.isDirectory()) continue;
    if (SALTAR.has(e.name) || e.name.startsWith('_wt-') || e.name.startsWith('.')) continue;
    repos(join(dir, e.name), prof - 1, acc);
  }
  return acc;
}

// ---------------------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------------------
if (!ES_MODULO) {
  const args = process.argv.slice(2);
  const opt = (/** @type {string} */ n, /** @type {string} */ d) => {
    const i = args.indexOf(n);
    return i >= 0 ? args[i + 1] : d;
  }
  ;
  const RAIZ = opt('--raiz', process.platform === 'win32' ? 'D:/VPS' : '/root/work');
  const JSON_OUT = args.includes('--json');
  const SALIDA = opt('--salida', '');
  const UN_REPO = opt('--repo', '');

  /** @type {{repo: string, ficheros: number, violaciones: any[]}[]} */
  const informe = [];
  if (UN_REPO) {
    informe.push(analizarRepo(UN_REPO));
  } else {
    for (const base of ['projs', 'transversales']) {
      const d = join(RAIZ, base);
      if (!existsSync(d)) continue;
      for (const repo of repos(d)) informe.push(analizarRepo(repo));
    }
  }

  const total = informe.reduce((n, r) => n + r.violaciones.length, 0);

  if (JSON_OUT) {
    console.log(JSON.stringify({ raiz: RAIZ, repos: informe, total }, null, 2));
  } else {
    for (const r of informe) {
      if (!r.violaciones.length) continue;
      console.log(`\n${r.repo} (${r.violaciones.length} violaciones en ${r.ficheros} ficheros)`);
      for (const v of r.violaciones) console.log(`  ${v.archivo}:${v.linea}  [${v.regla}] ${v.detalle}`);
    }
    console.log(`\nTOTAL: ${total} violaciones en ${informe.length} repos`);
  }

  if (SALIDA) {
    const md = [];
    md.push(`# Auditoría de formato (reglas 1-3 del autor, 11-dic-2026)`);
    md.push('');
    md.push(`Generado por \`herramientas/check-formato.mjs\` (raíz \`${RAIZ}\`).`);
    md.push('');
    md.push('| repo | ficheros | R1 una sentencia por línea | R2 un type por línea | R3 type en vez de interface | total |');
    md.push('|---|---|---|---|---|---|');
    for (const r of informe.sort((a, b) => b.violaciones.length - a.violaciones.length)) {
      const c = (/** @type {string} */ regla) => r.violaciones.filter((v) => v.regla === regla).length;
      md.push(`| ${r.repo} | ${r.ficheros} | ${c('una-sentencia-por-linea')} | ${c('un-type-por-linea')} | ${c('type-en-vez-de-interface')} | ${r.violaciones.length} |`);
    }
    md.push('');
    md.push(`**TOTAL: ${total} violaciones.**`);
    writeFileSync(SALIDA, md.join('\n') + '\n', 'utf8');
    console.log(`informe escrito en ${SALIDA}`);
  }

  process.exit(total > 0 ? 1 : 0);
}
