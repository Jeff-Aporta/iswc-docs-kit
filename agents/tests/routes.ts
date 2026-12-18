/**
 * Rutas de los componentes para los guardianes de estructura.
 *
 * Fuente única: `src/js/kit-tags.ts` (el mismo registro que usa el loader). Un test no vuelve a
 * listar carpetas ni a adivinar dónde vive un componente.
 */
import { join } from 'node:path';
import { SOURCE_FOLDERS, DOCS_TAGS, componentRoute, VIEW_TAGS } from '../../src/js/kit-tags.ts';

export const ROOT = join(import.meta.dirname!, '..', '..');
export const DIST = join(ROOT, 'dist', 'cdn');
export const BASE_COMPONENT = join(ROOT, 'src', 'js', 'base', 'component.ts');
export const BARRIL = join(ROOT, 'src', 'js', 'components', 'docs', 'all.ts');

/** Todos los componentes propios, transversales y de vista. */
export const COMPONENTS: string[] = [...DOCS_TAGS, ...Object.values(VIEW_TAGS).flat()];

/**
 * Carpeta fuente. Desde la regla del autor (10-dic-2026) en `view/` no hay componentes:
 * todos viven en `src/js/components/docs/<dominio>/` y el build publica solo `dist/cdn/js/`.
 * La RUTA PÚBLICA no cambia (el build aplana las carpetas al publicar).
 */
function carpetaFuente(tag: string): string {
  const dominio = SOURCE_FOLDERS[tag];
  if (!dominio) throw new Error(`${tag} no está registrado en kit-tags.ts`);
  return join('src', 'js', 'components', 'docs', dominio);
}

/** Archivo fuente: `ext` = 'ts' | 'scss' | 'json' | 'md'. */
export const fuente = (tag: string, ext: string): string => join(ROOT, carpetaFuente(tag), `${tag}.${ext}`);

/** Artefacto publicado en `dist/cdn`: `ext` = 'js' | 'css' | 'd.ts'. */
export const publicado = (tag: string, ext: string): string => join(DIST, componentRoute(tag)!, `${tag}.${ext}`);
