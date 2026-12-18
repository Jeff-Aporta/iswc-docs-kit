/**
 * documento-estricto.schemas.ts — contrato ESTRICTO del documento InSoft `kind:"config"` versión 2.
 *
 * Este es el contrato que publica un server para el visor de API (el ISS lo guarda en su tabla y lo
 * sirve en `GET /api/docs?v=json`): por endpoint, método, ruta, sesión y permiso, parámetros, cuerpo y
 * respuestas con sus schemas y ejemplos. Nada documental (sin markdown largo por operación ni portada
 * en prosa). Todo objeto es `.strict()` (una clave de más es error), los textos y los ids tienen forma
 * fija y `superRefine` cierra la integridad referencial: cada id nombra algo que existe y nada del
 * catálogo queda huérfano. Solo depende de `zod`: los servers lo vendorizan tal cual y validan al escribir.
 *
 * El visor sigue pintando documentos tolerantes (`documento.schema.ts`, iswc v1 u OpenAPI 3) y con este
 * schema dice si el documento admite el parse estricto (`validateStrictDocument`).
 *
 * Dueño: este repo (iswc-docs-kit) es el único dueño del visor de API; el contrato va con él.
 */

import { z } from '../../base/zod.js';

/** Métodos HTTP que admite el documento estricto (`query`: listado con el filtro en el cuerpo). */
const StrictMethodSchema = z.enum(['get', 'post', 'put', 'patch', 'delete', 'query']);

/** Id de catálogo, tag de subgrupo o plantilla: kebab-case en minúsculas. */
const StrictIdSchema = z.string().regex(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, 'id kebab-case en minúsculas');

/** Icono Iconify de la colección mdi. */
const StrictIconSchema = z.string().regex(/^mdi:[a-z0-9-]+$/, 'icono mdi:<nombre>');

/** Ruta del server sin el prefijo `/api`, con parámetros `{nombre}`. */
const StrictRouteSchema = z.string().regex(/^\/[A-Za-z0-9_\-/{}.]*$/, 'ruta /x/{pk}');

/** Permiso que exige el endpoint (id SEG `METODO:/ruta`, `QUERY:/x` o `CFG:/x`). */
const StrictPermissionSchema = z.string().regex(/^[A-Z]+:\/[A-Za-z0-9_\-/{}.]*$/, 'permiso METODO:/ruta');

/** Controller y método que atienden el endpoint (`TClaseController.metodo`). */
const StrictControllerSchema = z.string().regex(/^T[A-Za-z0-9]+\.[A-Za-z0-9_]+$/, 'controller TClase.metodo');

/** Código HTTP de tres dígitos. */
const StrictCodeSchema = z.string().regex(/^[1-5]\d\d$/, 'código HTTP de 3 dígitos');

/** Texto de una línea, sin markdown de bloque. */
const strictText = (): z.ZodString => z.string().trim().min(1);

/** Tipos de JSON Schema que describe el documento. */
const StrictTypeSchema = z.enum(['object', 'array', 'string', 'integer', 'number', 'boolean']);

/** Formatos de cadena que el visor reconoce. */
const StrictFormatSchema = z.enum(['date-time', 'date', 'uri', 'email', 'uuid', 'binary']);

/** Subconjunto estricto de JSON Schema que usan parámetros, cuerpos y respuestas (recursivo). */
const StrictJsonSchemaSchema = z.strictObject({
  type: StrictTypeSchema,
  description: strictText().optional(),
  format: StrictFormatSchema.optional(),
  enum: z.array(z.union([z.string(), z.number()])).min(1).optional(),
  minimum: z.number().optional(),
  maximum: z.number().optional(),
  default: z.json().optional(),
  example: z.json().optional(),
  required: z.array(strictText()).optional(),
  get properties() {
    return z.record(strictText(), StrictJsonSchemaSchema).optional();
  },
  get items() {
    return StrictJsonSchemaSchema.optional();
  },
});

/** Referencia a un schema del catálogo (`#/catalog/schemas/<id>`). */
const StrictRefSchema = z.object({ $ref: z.string().regex(/^#\/catalog\/schemas\/[a-z][a-z0-9-]*$/, 'ref #/catalog/schemas/<id>') }).strict();

const StrictInfoSchema = z.object({
  title: strictText(),
  version: z.string().regex(/^\d+\.\d+\.\d+$/, 'versión semver x.y.z'),
  /** Una o dos líneas: qué expone la API (sin markdown de bloque ni diagramas). */
  description: strictText().max(400).refine((s) => !/\n\s*\n|```|<[a-z]/i.test(s), 'descripción de una línea, sin bloques ni etiquetas'),
}).strict();

/** Cómo inicia sesión «Probar»: el portal del propio server o el orquestador de iswc. */
const StrictAuthSchema = z.object({
  enabled: z.boolean(),
  loginKind: z.enum(['portal', 'orquestador']),
  loginPath: z.string().startsWith('/'),
  app: strictText(),
  provider: z.enum(['patyia-portal', 'orquestador']),
}).strict();

const StrictServerSchema = z.object({ url: z.url(), description: strictText() }).strict();

const StrictViewerSchema = z.object({
  /** Espacio de nombres del server (`ISS`). */
  ns: z.string().regex(/^[A-Z][A-Z0-9]*$/, 'ns en mayúsculas'),
  brand: z.object({ title: strictText(), icon: StrictIconSchema }).strict(),
  auth: StrictAuthSchema,
  exports: z.object({
    openApiDownloadName: z.string().regex(/\.openapi\.json$/, 'termina en .openapi.json'),
    isDownloadName: z.string().regex(/\.json$/, 'termina en .json'),
  }).strict(),
  servers: z.array(StrictServerSchema).min(1).optional(),
}).strict();

const StrictSubgroupSchema = z.object({ id: StrictIdSchema, name: strictText(), icon: StrictIconSchema, description: strictText() }).strict();

const StrictTagSchema = z.object({ name: strictText(), description: strictText(), subgroups: z.array(StrictSubgroupSchema).min(1) }).strict();

const StrictParamSchema = z.object({
  name: strictText(),
  in: z.enum(['path', 'query']),
  required: z.boolean(),
  description: strictText(),
  schema: StrictJsonSchemaSchema,
  example: z.json().optional(),
}).strict();

const StrictBodySchema = z.object({
  required: z.boolean(),
  description: strictText(),
  schema: z.union([StrictRefSchema, StrictJsonSchemaSchema]),
  /** Ejemplo del cuerpo en `catalog.requestBodies`. */
  bodyKey: StrictIdSchema,
}).strict();

/** Respuesta concreta de un código (template `raw`). */
const StrictItemResponseSchema = z.object({
  description: strictText(),
  schema: StrictJsonSchemaSchema.optional(),
  payload: StrictIdSchema.optional(),
  example: z.json().optional(),
}).strict();

/**
 * Respuestas: un template que el visor expande a códigos concretos (`ok` → 200; `auth`/`authForbidden` →
 * 200/401/403; `authNotFound` → 200/401/404; `deleteEnvelope` → 200 con la fila borrada/401/404) o `raw`
 * con cada código declarado. `schema` (opcional en los templates) describe el contenido de `respuesta`.
 */
const StrictResponsesSchema = z.discriminatedUnion('template', [
  z.object({ template: z.literal('ok'), description: strictText(), payload: StrictIdSchema, schema: z.union([StrictRefSchema, StrictJsonSchemaSchema]).optional() }).strict(),
  z.object({ template: z.literal('auth'), description: strictText(), payload: StrictIdSchema, schema: z.union([StrictRefSchema, StrictJsonSchemaSchema]).optional() }).strict(),
  z.object({ template: z.literal('authForbidden'), description: strictText(), payload: StrictIdSchema, schema: z.union([StrictRefSchema, StrictJsonSchemaSchema]).optional() }).strict(),
  z.object({ template: z.literal('authNotFound'), description: strictText(), payload: StrictIdSchema, schema: z.union([StrictRefSchema, StrictJsonSchemaSchema]).optional() }).strict(),
  z.object({ template: z.literal('deleteEnvelope'), description: strictText(), payload: StrictIdSchema, schema: StrictIdSchema }).strict(),
  z.object({ template: z.literal('raw'), items: z.record(StrictCodeSchema, StrictItemResponseSchema).refine((i) => Object.keys(i).length > 0, 'raw sin items') }).strict(),
]);

const StrictOperationSchema = z.object({
  summary: strictText().max(80),
  description: strictText().max(400),
  tags: z.tuple([strictText()]),
  subgroup: StrictIdSchema,
  security: z.enum(['bearer', 'none']),
  /** Permiso del endpoint; obligatorio con `security: "bearer"`, prohibido sin sesión. */
  permission: StrictPermissionSchema.optional(),
  controller: StrictControllerSchema,
  parameters: z.array(StrictParamSchema).min(1).optional(),
  requestBody: StrictBodySchema.optional(),
  responses: StrictResponsesSchema,
  /** Plantilla de adjuntos de «Probar» (`catalog.tryitAttachments.templates`). */
  tryitAttachments: StrictIdSchema.optional(),
}).strict().superRefine((op, ctx) => {
  if (op.security === 'bearer' && !op.permission) ctx.addIssue({ code: 'custom', path: ['permission'], message: 'un endpoint con sesión declara su permiso' });
  if (op.security === 'none' && op.permission) ctx.addIssue({ code: 'custom', path: ['permission'], message: 'un endpoint público no declara permiso' });
});

const StrictAttachmentSchema = z.object({
  max: z.number().int().min(1).max(20),
  field: strictText(),
  encoding: z.literal('dataUrl'),
  filePicker: z.boolean().optional(),
  clipboard: z.boolean().optional(),
}).strict();

const StrictCatalogSchema = z.object({
  /** Ejemplos de `respuesta` por id (lo que devuelve el endpoint dentro del sobre). */
  payloads: z.record(StrictIdSchema, z.json()),
  /** Ejemplos de cuerpo por id (`requestBody.bodyKey`). */
  requestBodies: z.record(StrictIdSchema, z.json()),
  schemas: z.record(StrictIdSchema, StrictJsonSchemaSchema),
  tryitAttachments: z.object({
    templates: z.record(StrictIdSchema, z.object({
      mode: z.literal('json'),
      bodyRawRule: z.literal('merge'),
      audios: StrictAttachmentSchema.optional(),
      images: StrictAttachmentSchema.optional(),
    }).strict().refine((t) => !!t.audios || !!t.images, 'plantilla sin adjuntos')),
  }).strict(),
}).strict();

/** Documento estricto: iswc `kind:"config"` versión 2 (el de los endpoints) con integridad referencial. */
export const STRICT_DOCUMENT_SCHEMA = z.object({
  kind: z.literal('config'),
  version: z.literal(2),
  info: StrictInfoSchema,
  viewer: StrictViewerSchema,
  tags: z.array(StrictTagSchema).min(1),
  paths: z.record(StrictRouteSchema, z.partialRecord(StrictMethodSchema, StrictOperationSchema)),
  catalog: StrictCatalogSchema,
}).strict().superRefine((d, ctx) => {
  const falta = (path: PropertyKey[], message: string): void => ctx.addIssue({ code: 'custom', path, message });
  const usados: Record<'payloads' | 'requestBodies' | 'schemas' | 'tryitAttachments', Set<string>> = {
    payloads: new Set<string>(),
    requestBodies: new Set<string>(),
    schemas: new Set<string>(),
    tryitAttachments: new Set<string>(),
  };
  const tablas: Record<'payloads' | 'requestBodies' | 'schemas' | 'tryitAttachments', Record<string, unknown>> = {
    payloads: d.catalog.payloads,
    requestBodies: d.catalog.requestBodies,
    schemas: d.catalog.schemas,
    tryitAttachments: d.catalog.tryitAttachments.templates,
  };
  const usar = (tipo: 'payloads' | 'requestBodies' | 'schemas' | 'tryitAttachments', id: string, path: PropertyKey[]): void => {
    usados[tipo].add(id);
    if (!(id in tablas[tipo])) falta(path, `«${id}» no existe en catalog.${tipo}`);
  };
  const refs = (v: unknown, path: PropertyKey[]): void => {
    for (const m of JSON.stringify(v ?? null).matchAll(/"#\/catalog\/schemas\/([a-z0-9-]+)"/g)) usar('schemas', m[1] ?? '', path);
  };
  const nombres = new Set<string>();
  d.tags.forEach((t, i) => {
    if (nombres.has(t.name)) falta(['tags', i, 'name'], `tag «${t.name}» repetido`);
    nombres.add(t.name);
  });
  const subgrupos = new Map(d.tags.map((t) => [t.name, new Set(t.subgroups.map((s) => s.id))]));
  for (const [ruta, ops] of Object.entries(d.paths)) {
    const enRuta = [...ruta.matchAll(/\{([^}]+)\}/g)].map((m) => m[1] ?? '').sort();
    if (!Object.keys(ops).length) falta(['paths', ruta], 'ruta sin métodos');
    for (const [metodo, op] of Object.entries(ops)) {
      if (!op) continue;
      const p = ['paths', ruta, metodo];
      const tag = op.tags[0];
      const delTag = subgrupos.get(tag);
      if (!delTag) falta([...p, 'tags', 0], `tag «${tag}» no existe en tags`);
      else if (!delTag.has(op.subgroup)) falta([...p, 'subgroup'], `subgrupo «${op.subgroup}» no existe en el tag «${tag}»`);
      const declarados = (op.parameters ?? []).filter((x) => x.in === 'path').map((x) => x.name).sort();
      if (JSON.stringify(declarados) !== JSON.stringify(enRuta)) falta([...p, 'parameters'], `parámetros de ruta ${JSON.stringify(declarados)} ≠ ${JSON.stringify(enRuta)}`);
      if (op.requestBody) {
        usar('requestBodies', op.requestBody.bodyKey, [...p, 'requestBody', 'bodyKey']);
        refs(op.requestBody.schema, [...p, 'requestBody', 'schema']);
      }
      const r = op.responses;
      if (r.template === 'raw') {
        for (const [codigo, item] of Object.entries(r.items)) {
          if (item.payload) usar('payloads', item.payload, [...p, 'responses', 'items', codigo, 'payload']);
          refs(item.schema, [...p, 'responses', 'items', codigo, 'schema']);
        }
      } else {
        usar('payloads', r.payload, [...p, 'responses', 'payload']);
        if (r.template === 'deleteEnvelope') usar('schemas', r.schema, [...p, 'responses', 'schema']);
        else refs(r.schema, [...p, 'responses', 'schema']);
      }
      if (op.tryitAttachments) usar('tryitAttachments', op.tryitAttachments, [...p, 'tryitAttachments']);
    }
  }
  for (const s of Object.values(d.catalog.schemas)) refs(s, ['catalog', 'schemas']);
  for (const tipo of ['payloads', 'requestBodies', 'schemas', 'tryitAttachments'] as const) {
    for (const id of Object.keys(tablas[tipo])) if (!usados[tipo].has(id)) falta(['catalog', tipo, id], `«${id}» de catalog.${tipo} no lo usa ningún endpoint`);
  }
});

/** Veredicto del parse estricto: `applies` es falso si el documento no es InSoft (un OpenAPI 3 no aplica). */
export type StrictVerdict = { applies: boolean; ok: boolean; errors: string[] };

/**
 * ¿Admite el parse estricto (iswc `kind:"config"` v2)? Cada error con su ruta JSON.
 * Un OpenAPI 3 no aplica (el estricto es el contrato iswc); un iswc v1 aplica y no lo admite.
 */
export function validateStrictDocument(doc: unknown): StrictVerdict {
  const esConfig = !!doc && typeof doc === 'object' && (doc as { kind?: unknown }).kind === 'config';
  if (!esConfig) return { applies: false, ok: false, errors: [] };
  const r = STRICT_DOCUMENT_SCHEMA.safeParse(doc);
  if (r.success) return { applies: true, ok: true, errors: [] };
  return {
    applies: true,
    ok: false,
    errors: r.error.issues.map((i) => `${i.path.length ? i.path.map(String).join(' › ') : '(raíz)'}: ${i.message}`),
  };
}
