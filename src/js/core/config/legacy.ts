/**
 * legado.ts — nombres anteriores a iswc-docs que todavía llegan de fuera.
 *
 * El visor se llamó isc-swagger y sus piezas `sw-*`. Hosts ya desplegados, enlaces compartidos y
 * almacenes del navegador siguen usando esos nombres: se aceptan, se traducen al nombre actual y se
 * avisa una vez por consola. Nunca en silencio, para que el host sepa qué debe actualizar.
 *
 * Los valores que viajan por el cable hacia otro sistema (ids de app en el login del orquestador)
 * no son nomenclatura del visor sino contrato ajeno: se conservan tal cual.
 */

/** `kind` del documento IS antes del renombre. */
export const KIND_LEGACY_DOCUMENT = 'insoft.swagger-viewer';
/** Global que el host fijaba antes de `__DOCS_CONFIG__`. */
export const LEGACY_GLOBAL_CONFIG = '__SWAGGER_CONFIG__';
/** `<script type="application/json">` embebido antes de `#docs-config`. */
export const LEGACY_CONFIG_ID = 'sw-config';
/** Clave del driver en `localStorage` antes de `docs:driver`. */
export const LEGACY_DRIVER_KEY = 'sw:driver';

/** Contrato con el orquestador (`main-orchestrator`): ids de app que espera el login. No cambian. */
export const APP_LOGIN_ORQUESTADOR = 'swagger';
export const APP_LEGACY_LOGIN = 'swagger-viewer';

const DRIVERS_LEGADO: Readonly<Record<string, string>> = { 'sw-app': 'docs-app', 'sw-minidoc': 'docs-minidoc' };

const avisados = new Set<string>();

/** Avisa una sola vez por nombre viejo. */
export function warnLegacy(viejo: string, nuevo: string): void {
  if (avisados.has(viejo)) return;
  avisados.add(viejo);
  console.warn(`[iswc-docs] «${viejo}» es un nombre legado; usa «${nuevo}». Se acepta por compatibilidad.`);
}

/** Traduce un id de driver viejo (`sw-app`, `sw-minidoc`) al actual; lo demás pasa igual. */
export function currentDriver(v: unknown): unknown {
  if (typeof v !== 'string' || !(v in DRIVERS_LEGADO)) return v;
  warnLegacy(v, DRIVERS_LEGADO[v]!);
  return DRIVERS_LEGADO[v];
}

/* ── Alias @deprecated (migración de idioma, 11-dic-2026) ── */

/**
 * @deprecated Renombrado a `KIND_LEGACY_DOCUMENT` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */export const KIND_DOCUMENTO_LEGADO = KIND_LEGACY_DOCUMENT;

/**
 * @deprecated Renombrado a `LEGACY_GLOBAL_CONFIG` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */export const GLOBAL_CONFIG_LEGADO = LEGACY_GLOBAL_CONFIG;

/**
 * @deprecated Renombrado a `LEGACY_CONFIG_ID` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */export const ID_CONFIG_LEGADO = LEGACY_CONFIG_ID;

/**
 * @deprecated Renombrado a `LEGACY_DRIVER_KEY` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */export const CLAVE_DRIVER_LEGADO = LEGACY_DRIVER_KEY;

/**
 * @deprecated Renombrado a `APP_LEGACY_LOGIN` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */export const APP_LOGIN_VISOR = APP_LEGACY_LOGIN;

/**
 * @deprecated Renombrado a `warnLegacy` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */export const avisarLegado = warnLegacy;

/**
 * @deprecated Renombrado a `currentDriver` (migración de idioma, 11-dic-2026).
 * Se retira en la Ola 6. No usar en código nuevo.
 */export const driverActual = currentDriver;
