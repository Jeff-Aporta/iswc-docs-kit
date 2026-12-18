/**
 * api-viewer.test.ts — el visor de API tiene UN dueño (este repo).
 *
 * Lo que se prueba es el QUÉ, no el cómo:
 *   1. el contrato ESTRICTO del documento (InSoft v2) vive aquí y lo valida un server al escribir;
 *   2. el flujo de cada endpoint se arma en el dominio (sin DOM);
 *   3. los atributos heredados del visor anterior (puente con fecha) se aplican al arranque.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const { validateStrictDocument } = await import('../../../dist/cdn/js/dominio/documento-estricto.schemas.js');
const { buildOperationSequence } = await import('../../../dist/cdn/js/dominio/operacion-secuencia.js');
const { applyLegacyAttributes } = await import('../../../dist/cdn/js/core/config.js');

/** Documento InSoft v2 mínimo y coherente con el contrato estricto. */
const DOC = {
  kind: 'config',
  version: 2,
  info: { title: 'API de prueba', version: '1.0.0', description: 'Documento minimo.' },
  viewer: {
    ns: 'ISS',
    brand: { title: 'API de prueba', icon: 'mdi:api' },
    auth: { enabled: false, loginKind: 'portal', loginPath: '/auth/login', app: 'portal', provider: 'patyia-portal' },
    exports: { openApiDownloadName: 'api.openapi.json', isDownloadName: 'api.json' },
  },
  tags: [
    {
      name: 'Sistema',
      description: 'Endpoints del sistema',
      subgroups: [{ id: 'general', name: 'General', icon: 'mdi:folder-outline', description: 'Lo general' }],
    },
  ],
  paths: {
    '/salud': {
      get: {
        summary: 'Salud del servidor',
        description: 'Responde con el estado del servidor.',
        tags: ['Sistema'],
        subgroup: 'general',
        security: 'none',
        controller: 'TSaludController.salud',
        responses: { template: 'ok', description: 'Estado', payload: 'salud' },
      },
    },
  },
  catalog: {
    payloads: { salud: { resultado: true } },
    requestBodies: {},
    schemas: {},
    tryitAttachments: { templates: {} },
  },
};

test('api-viewer: el contrato estricto admite el documento y señala donde falla', () => {
  const ok = validateStrictDocument(DOC);
  assert.equal(ok.applies, true);
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.errors, []);

  const roto = { ...DOC, info: { ...DOC.info, version: '1.0' } };
  const mal = validateStrictDocument(roto);
  assert.equal(mal.applies, true);
  assert.equal(mal.ok, false);
  assert.ok(mal.errors.some((e) => e.startsWith('info › version:')), `errores: ${mal.errors.join(' | ')}`);
});

test('api-viewer: un OpenAPI 3 no aplica al contrato estricto (es de InSoft)', () => {
  const v = validateStrictDocument({ openapi: '3.0.3', paths: {} });
  assert.equal(v.applies, false);
  assert.equal(v.ok, false);
});

test('api-viewer: el flujo de un endpoint es cliente → server → controller → respuestas', () => {
  const flujo = buildOperationSequence({
    method: 'get',
    path: '/salud',
    summary: 'Salud',
    controller: 'TSaludController.salud',
    session: false,
    responses: { '200': { description: 'OK' }, '401': { description: 'No autorizado' } },
  });
  assert.equal(flujo.sequence.actors.length, 3);
  assert.ok(flujo.sequence.messages.some((m) => m.label.includes('GET /salud')));
  assert.ok(flujo.sequence.messages.some((m) => m.label.includes('salud()')));
  assert.equal(flujo.sequence.fragments.length, 1);
  assert.equal(flujo.sequence.fragments[0]?.kind, 'alt');
});

test('api-viewer: los atributos heredados dan la URL del documento y la base de «Probar»', () => {
  const config = applyLegacyAttributes({}, { src: '/api/docs?v=json', apiBase: 'https://host/api' });
  assert.equal(config.specUrl, '/api/docs?v=json');
  assert.equal(config.apiBase, 'https://host/api');

  // Con documento embebido, la URL del documento no se pisa.
  const conDoc = applyLegacyAttributes({ spec: { paths: {} } }, { src: '/api/docs?v=json' });
  assert.equal(conDoc.specUrl, undefined);
});
