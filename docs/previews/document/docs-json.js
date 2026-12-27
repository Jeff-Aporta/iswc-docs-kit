import '../../../dist/cdn/js/components/docs/docs-json.js';
import { create, section, montar, registrarEventos } from '../../preview-kit.js';

const payload = {
  encabezado: { resultado: true, mensaje: 'OK', codigo: null },
  datos: [
    { itercero: 810000630, nombre: 'InSoft S.A.S.', activo: true, saldo: 1234567.89 },
    { itercero: 900123456, nombre: 'ContaPyme Ltda.', activo: false, saldo: -42.5 },
  ],
  total: 2,
};

montar('docs-json', 'Bloque de JSON con resaltado y botón de copiar. El resaltado es una pasada de regex sobre el texto ya escapado: no hay parser, porque el valor puede no ser JSON válido.', [
  section('Respuesta típica', 'Claves, cadenas, números, booleanos y null tienen color propio.',
    create('docs-json', { value: JSON.stringify(payload, null, 2), maxHeight: '20rem' })),
  section('No es JSON', 'Un 500 que devuelve HTML se enseña tal cual, sin romperse.',
    create('docs-json', { value: '<!doctype html>\n<html><body><h1>502 Bad Gateway</h1></body></html>', maxHeight: '10rem' })),
  section('Cuerpo largo', 'Con más contenido del que cabe, hace scroll interno en vez de estirar la página.',
    create('docs-json', { value: JSON.stringify(Array.from({ length: 40 }, (_, i) => ({ i, nombre: `fila ${i}` })), null, 2), maxHeight: '14rem' })),
]);
