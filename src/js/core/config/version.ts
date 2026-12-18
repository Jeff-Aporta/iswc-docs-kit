/**
 * version.ts — sello del build, para caducar el estado persistido.
 *
 * `__DOCS_BUILD__` lo sustituye esbuild en tiempo de compilación (ver `agents/scripts/build.ts`). En
 * desarrollo, si alguien carga el `.ts` sin pasar por el build, cae a `'dev'`: eso hace que la
 * geometría guardada se descarte en cada arranque, que es justo lo que conviene mientras se
 * está tocando el layout.
 */

declare const __DOCS_BUILD__: string;

export const DOCS_VERSION: string = typeof __DOCS_BUILD__ === 'string' ? __DOCS_BUILD__ : 'dev';
