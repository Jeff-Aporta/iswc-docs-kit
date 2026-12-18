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
/** Documento estricto: iswc `kind:"config"` versión 2 (el de los endpoints) con integridad referencial. */
export declare const STRICT_DOCUMENT_SCHEMA: z.ZodObject<{
    kind: z.ZodLiteral<"config">;
    version: z.ZodLiteral<2>;
    info: z.ZodObject<{
        title: z.ZodString;
        version: z.ZodString;
        description: z.ZodString;
    }, z.core.$strict>;
    viewer: z.ZodObject<{
        ns: z.ZodString;
        brand: z.ZodObject<{
            title: z.ZodString;
            icon: z.ZodString;
        }, z.core.$strict>;
        auth: z.ZodObject<{
            enabled: z.ZodBoolean;
            loginKind: z.ZodEnum<{
                orquestador: "orquestador";
                portal: "portal";
            }>;
            loginPath: z.ZodString;
            app: z.ZodString;
            provider: z.ZodEnum<{
                orquestador: "orquestador";
                "patyia-portal": "patyia-portal";
            }>;
        }, z.core.$strict>;
        exports: z.ZodObject<{
            openApiDownloadName: z.ZodString;
            isDownloadName: z.ZodString;
        }, z.core.$strict>;
        servers: z.ZodOptional<z.ZodArray<z.ZodObject<{
            url: z.ZodURL;
            description: z.ZodString;
        }, z.core.$strict>>>;
    }, z.core.$strict>;
    tags: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        description: z.ZodString;
        subgroups: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            icon: z.ZodString;
            description: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
    paths: z.ZodRecord<z.ZodString, z.ZodRecord<z.ZodEnum<{
        get: "get";
        post: "post";
        put: "put";
        patch: "patch";
        delete: "delete";
        query: "query";
    }> & z.core.$partial, z.ZodObject<{
        summary: z.ZodString;
        description: z.ZodString;
        tags: z.ZodTuple<[z.ZodString], null>;
        subgroup: z.ZodString;
        security: z.ZodEnum<{
            bearer: "bearer";
            none: "none";
        }>;
        permission: z.ZodOptional<z.ZodString>;
        controller: z.ZodString;
        parameters: z.ZodOptional<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            in: z.ZodEnum<{
                path: "path";
                query: "query";
            }>;
            required: z.ZodBoolean;
            description: z.ZodString;
            schema: z.ZodObject<{
                type: z.ZodEnum<{
                    string: "string";
                    number: "number";
                    boolean: "boolean";
                    object: "object";
                    array: "array";
                    integer: "integer";
                }>;
                description: z.ZodOptional<z.ZodString>;
                format: z.ZodOptional<z.ZodEnum<{
                    date: "date";
                    email: "email";
                    uuid: "uuid";
                    binary: "binary";
                    "date-time": "date-time";
                    uri: "uri";
                }>>;
                enum: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>;
                minimum: z.ZodOptional<z.ZodNumber>;
                maximum: z.ZodOptional<z.ZodNumber>;
                default: z.ZodOptional<z.ZodJSONSchema>;
                example: z.ZodOptional<z.ZodJSONSchema>;
                required: z.ZodOptional<z.ZodArray<z.ZodString>>;
                properties: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject</*elided*/ any, z.core.$strict>>>;
                items: z.ZodOptional<z.ZodObject</*elided*/ any, z.core.$strict>>;
            }, z.core.$strict>;
            example: z.ZodOptional<z.ZodJSONSchema>;
        }, z.core.$strict>>>;
        requestBody: z.ZodOptional<z.ZodObject<{
            required: z.ZodBoolean;
            description: z.ZodString;
            schema: z.ZodUnion<readonly [z.ZodObject<{
                $ref: z.ZodString;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodEnum<{
                    string: "string";
                    number: "number";
                    boolean: "boolean";
                    object: "object";
                    array: "array";
                    integer: "integer";
                }>;
                description: z.ZodOptional<z.ZodString>;
                format: z.ZodOptional<z.ZodEnum<{
                    date: "date";
                    email: "email";
                    uuid: "uuid";
                    binary: "binary";
                    "date-time": "date-time";
                    uri: "uri";
                }>>;
                enum: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>;
                minimum: z.ZodOptional<z.ZodNumber>;
                maximum: z.ZodOptional<z.ZodNumber>;
                default: z.ZodOptional<z.ZodJSONSchema>;
                example: z.ZodOptional<z.ZodJSONSchema>;
                required: z.ZodOptional<z.ZodArray<z.ZodString>>;
                properties: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject</*elided*/ any, z.core.$strict>>>;
                items: z.ZodOptional<z.ZodObject</*elided*/ any, z.core.$strict>>;
            }, z.core.$strict>]>;
            bodyKey: z.ZodString;
        }, z.core.$strict>>;
        responses: z.ZodDiscriminatedUnion<[z.ZodObject<{
            template: z.ZodLiteral<"ok">;
            description: z.ZodString;
            payload: z.ZodString;
            schema: z.ZodOptional<z.ZodUnion<readonly [z.ZodObject<{
                $ref: z.ZodString;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodEnum<{
                    string: "string";
                    number: "number";
                    boolean: "boolean";
                    object: "object";
                    array: "array";
                    integer: "integer";
                }>;
                description: z.ZodOptional<z.ZodString>;
                format: z.ZodOptional<z.ZodEnum<{
                    date: "date";
                    email: "email";
                    uuid: "uuid";
                    binary: "binary";
                    "date-time": "date-time";
                    uri: "uri";
                }>>;
                enum: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>;
                minimum: z.ZodOptional<z.ZodNumber>;
                maximum: z.ZodOptional<z.ZodNumber>;
                default: z.ZodOptional<z.ZodJSONSchema>;
                example: z.ZodOptional<z.ZodJSONSchema>;
                required: z.ZodOptional<z.ZodArray<z.ZodString>>;
                properties: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject</*elided*/ any, z.core.$strict>>>;
                items: z.ZodOptional<z.ZodObject</*elided*/ any, z.core.$strict>>;
            }, z.core.$strict>]>>;
        }, z.core.$strict>, z.ZodObject<{
            template: z.ZodLiteral<"auth">;
            description: z.ZodString;
            payload: z.ZodString;
            schema: z.ZodOptional<z.ZodUnion<readonly [z.ZodObject<{
                $ref: z.ZodString;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodEnum<{
                    string: "string";
                    number: "number";
                    boolean: "boolean";
                    object: "object";
                    array: "array";
                    integer: "integer";
                }>;
                description: z.ZodOptional<z.ZodString>;
                format: z.ZodOptional<z.ZodEnum<{
                    date: "date";
                    email: "email";
                    uuid: "uuid";
                    binary: "binary";
                    "date-time": "date-time";
                    uri: "uri";
                }>>;
                enum: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>;
                minimum: z.ZodOptional<z.ZodNumber>;
                maximum: z.ZodOptional<z.ZodNumber>;
                default: z.ZodOptional<z.ZodJSONSchema>;
                example: z.ZodOptional<z.ZodJSONSchema>;
                required: z.ZodOptional<z.ZodArray<z.ZodString>>;
                properties: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject</*elided*/ any, z.core.$strict>>>;
                items: z.ZodOptional<z.ZodObject</*elided*/ any, z.core.$strict>>;
            }, z.core.$strict>]>>;
        }, z.core.$strict>, z.ZodObject<{
            template: z.ZodLiteral<"authForbidden">;
            description: z.ZodString;
            payload: z.ZodString;
            schema: z.ZodOptional<z.ZodUnion<readonly [z.ZodObject<{
                $ref: z.ZodString;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodEnum<{
                    string: "string";
                    number: "number";
                    boolean: "boolean";
                    object: "object";
                    array: "array";
                    integer: "integer";
                }>;
                description: z.ZodOptional<z.ZodString>;
                format: z.ZodOptional<z.ZodEnum<{
                    date: "date";
                    email: "email";
                    uuid: "uuid";
                    binary: "binary";
                    "date-time": "date-time";
                    uri: "uri";
                }>>;
                enum: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>;
                minimum: z.ZodOptional<z.ZodNumber>;
                maximum: z.ZodOptional<z.ZodNumber>;
                default: z.ZodOptional<z.ZodJSONSchema>;
                example: z.ZodOptional<z.ZodJSONSchema>;
                required: z.ZodOptional<z.ZodArray<z.ZodString>>;
                properties: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject</*elided*/ any, z.core.$strict>>>;
                items: z.ZodOptional<z.ZodObject</*elided*/ any, z.core.$strict>>;
            }, z.core.$strict>]>>;
        }, z.core.$strict>, z.ZodObject<{
            template: z.ZodLiteral<"authNotFound">;
            description: z.ZodString;
            payload: z.ZodString;
            schema: z.ZodOptional<z.ZodUnion<readonly [z.ZodObject<{
                $ref: z.ZodString;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodEnum<{
                    string: "string";
                    number: "number";
                    boolean: "boolean";
                    object: "object";
                    array: "array";
                    integer: "integer";
                }>;
                description: z.ZodOptional<z.ZodString>;
                format: z.ZodOptional<z.ZodEnum<{
                    date: "date";
                    email: "email";
                    uuid: "uuid";
                    binary: "binary";
                    "date-time": "date-time";
                    uri: "uri";
                }>>;
                enum: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>;
                minimum: z.ZodOptional<z.ZodNumber>;
                maximum: z.ZodOptional<z.ZodNumber>;
                default: z.ZodOptional<z.ZodJSONSchema>;
                example: z.ZodOptional<z.ZodJSONSchema>;
                required: z.ZodOptional<z.ZodArray<z.ZodString>>;
                properties: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject</*elided*/ any, z.core.$strict>>>;
                items: z.ZodOptional<z.ZodObject</*elided*/ any, z.core.$strict>>;
            }, z.core.$strict>]>>;
        }, z.core.$strict>, z.ZodObject<{
            template: z.ZodLiteral<"deleteEnvelope">;
            description: z.ZodString;
            payload: z.ZodString;
            schema: z.ZodString;
        }, z.core.$strict>, z.ZodObject<{
            template: z.ZodLiteral<"raw">;
            items: z.ZodRecord<z.ZodString, z.ZodObject<{
                description: z.ZodString;
                schema: z.ZodOptional<z.ZodObject<{
                    type: z.ZodEnum<{
                        string: "string";
                        number: "number";
                        boolean: "boolean";
                        object: "object";
                        array: "array";
                        integer: "integer";
                    }>;
                    description: z.ZodOptional<z.ZodString>;
                    format: z.ZodOptional<z.ZodEnum<{
                        date: "date";
                        email: "email";
                        uuid: "uuid";
                        binary: "binary";
                        "date-time": "date-time";
                        uri: "uri";
                    }>>;
                    enum: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>;
                    minimum: z.ZodOptional<z.ZodNumber>;
                    maximum: z.ZodOptional<z.ZodNumber>;
                    default: z.ZodOptional<z.ZodJSONSchema>;
                    example: z.ZodOptional<z.ZodJSONSchema>;
                    required: z.ZodOptional<z.ZodArray<z.ZodString>>;
                    properties: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject</*elided*/ any, z.core.$strict>>>;
                    items: z.ZodOptional<z.ZodObject</*elided*/ any, z.core.$strict>>;
                }, z.core.$strict>>;
                payload: z.ZodOptional<z.ZodString>;
                example: z.ZodOptional<z.ZodJSONSchema>;
            }, z.core.$strict>>;
        }, z.core.$strict>], "template">;
        tryitAttachments: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>>>;
    catalog: z.ZodObject<{
        payloads: z.ZodRecord<z.ZodString, z.ZodJSONSchema>;
        requestBodies: z.ZodRecord<z.ZodString, z.ZodJSONSchema>;
        schemas: z.ZodRecord<z.ZodString, z.ZodObject<{
            type: z.ZodEnum<{
                string: "string";
                number: "number";
                boolean: "boolean";
                object: "object";
                array: "array";
                integer: "integer";
            }>;
            description: z.ZodOptional<z.ZodString>;
            format: z.ZodOptional<z.ZodEnum<{
                date: "date";
                email: "email";
                uuid: "uuid";
                binary: "binary";
                "date-time": "date-time";
                uri: "uri";
            }>>;
            enum: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>>;
            minimum: z.ZodOptional<z.ZodNumber>;
            maximum: z.ZodOptional<z.ZodNumber>;
            default: z.ZodOptional<z.ZodJSONSchema>;
            example: z.ZodOptional<z.ZodJSONSchema>;
            required: z.ZodOptional<z.ZodArray<z.ZodString>>;
            properties: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject</*elided*/ any, z.core.$strict>>>;
            items: z.ZodOptional<z.ZodObject</*elided*/ any, z.core.$strict>>;
        }, z.core.$strict>>;
        tryitAttachments: z.ZodObject<{
            templates: z.ZodRecord<z.ZodString, z.ZodObject<{
                mode: z.ZodLiteral<"json">;
                bodyRawRule: z.ZodLiteral<"merge">;
                audios: z.ZodOptional<z.ZodObject<{
                    max: z.ZodNumber;
                    field: z.ZodString;
                    encoding: z.ZodLiteral<"dataUrl">;
                    filePicker: z.ZodOptional<z.ZodBoolean>;
                    clipboard: z.ZodOptional<z.ZodBoolean>;
                }, z.core.$strict>>;
                images: z.ZodOptional<z.ZodObject<{
                    max: z.ZodNumber;
                    field: z.ZodString;
                    encoding: z.ZodLiteral<"dataUrl">;
                    filePicker: z.ZodOptional<z.ZodBoolean>;
                    clipboard: z.ZodOptional<z.ZodBoolean>;
                }, z.core.$strict>>;
            }, z.core.$strict>>;
        }, z.core.$strict>;
    }, z.core.$strict>;
}, z.core.$strict>;
/** Veredicto del parse estricto: `applies` es falso si el documento no es InSoft (un OpenAPI 3 no aplica). */
export type StrictVerdict = {
    applies: boolean;
    ok: boolean;
    errors: string[];
};
/**
 * ¿Admite el parse estricto (iswc `kind:"config"` v2)? Cada error con su ruta JSON.
 * Un OpenAPI 3 no aplica (el estricto es el contrato iswc); un iswc v1 aplica y no lo admite.
 */
export declare function validateStrictDocument(doc: unknown): StrictVerdict;
