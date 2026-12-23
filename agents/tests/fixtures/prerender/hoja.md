# Hoja de prueba

Texto previo.

```iswc-flowchart diagram-style=paradigm
{
  "flowchart": {
    "title": "Facturación electrónica",
    "subtitle": "de la venta al acuse de la DIAN",
    "direction": "TB",
    "groups": [
      {
        "id": "g-emision",
        "name": "Emisión",
        "hue": 239
      },
      {
        "id": "g-dian",
        "name": "DIAN",
        "hue": 199
      },
      {
        "id": "g-cierre",
        "name": "Cierre",
        "hue": 38
      }
    ],
    "nodes": [
      {
        "id": "a",
        "label": "Inicio",
        "shape": "stadium",
        "group": "g-emision"
      },
      {
        "id": "b",
        "label": "Registrar venta",
        "group": "g-emision",
        "desc": "Se arma el documento con el tercero y los ítems facturados."
      },
      {
        "id": "c",
        "label": "¿Datos completos?",
        "shape": "diamond",
        "group": "g-emision"
      },
      {
        "id": "d",
        "label": "Corregir datos",
        "group": "g-emision"
      },
      {
        "id": "e",
        "label": "Generar XML y firmar",
        "group": "g-dian",
        "desc": "Se construye el **XML UBL** y se aplica la firma digital del emisor."
      },
      {
        "id": "f",
        "label": "Enviar a la DIAN",
        "group": "g-dian"
      },
      {
        "id": "g",
        "label": "Almacenar CUFE",
        "shape": "cylinder",
        "group": "g-cierre"
      },
      {
        "id": "h",
        "label": "Fin",
        "shape": "stadium",
        "group": "g-cierre"
      }
    ],
    "edges": [
      {
        "from": "a",
        "to": "b"
      },
      {
        "from": "b",
        "to": "c"
      },
      {
        "from": "c",
        "to": "d",
        "label": "no"
      },
      {
        "from": "d",
        "to": "b",
        "kind": "dashed"
      },
      {
        "from": "c",
        "to": "e",
        "label": "sí"
      },
      {
        "from": "e",
        "to": "f"
      },
      {
        "from": "f",
        "to": "g"
      },
      {
        "from": "g",
        "to": "h"
      }
    ]
  }
}
```

Entre bloques.

```iswc-er tab="Entidades y relaciones"
{
  "erDiagram": {
    "title": "Facturación electrónica",
    "direction": "LR",
    "groups": [
      {
        "id": "g1",
        "name": "Facturación",
        "hue": 199
      },
      {
        "id": "g2",
        "name": "Terceros",
        "hue": 239
      }
    ],
    "entities": [
      {
        "id": "FACTURA",
        "name": "FACTURA",
        "group": "g1",
        "attributes": [
          {
            "name": "id",
            "type": "int",
            "key": "PK"
          },
          {
            "name": "cliente_id",
            "type": "int",
            "key": "FK"
          },
          {
            "name": "fecha",
            "type": "date"
          },
          {
            "name": "total",
            "type": "decimal"
          }
        ]
      },
      {
        "id": "ITEM",
        "name": "ITEM_FACTURA",
        "group": "g1",
        "attributes": [
          {
            "name": "id",
            "type": "int",
            "key": "PK"
          },
          {
            "name": "factura_id",
            "type": "int",
            "key": "FK"
          },
          {
            "name": "producto_id",
            "type": "int",
            "key": "FK"
          },
          {
            "name": "cantidad",
            "type": "decimal"
          }
        ]
      },
      {
        "id": "CLIENTE",
        "name": "CLIENTE",
        "group": "g2",
        "attributes": [
          {
            "name": "id",
            "type": "int",
            "key": "PK"
          },
          {
            "name": "nombre",
            "type": "varchar"
          }
        ]
      },
      {
        "id": "PRODUCTO",
        "name": "PRODUCTO",
        "group": "g2",
        "attributes": [
          {
            "name": "id",
            "type": "int",
            "key": "PK"
          },
          {
            "name": "nombre",
            "type": "varchar"
          },
          {
            "name": "precio",
            "type": "decimal"
          }
        ]
      }
    ],
    "relations": [
      {
        "from": "FACTURA",
        "to": "CLIENTE",
        "label": "pertenece a",
        "fromCard": "many",
        "toCard": "one",
        "identifying": true
      },
      {
        "from": "FACTURA",
        "to": "ITEM",
        "label": "contiene",
        "fromCard": "one",
        "toCard": "many",
        "identifying": true
      },
      {
        "from": "ITEM",
        "to": "PRODUCTO",
        "label": "referencia",
        "fromCard": "zeroOrOne",
        "toCard": "zeroOrMany",
        "identifying": false
      }
    ]
  }
}
```

Entre bloques.

```iswc-mindmap
{
  "mindmap": {
    "title": "Acme",
    "layout": "radial",
    "nodes": [
      {
        "id": "root",
        "label": "Acme",
        "icon": "mdi:star",
        "hue": 210
      },
      {
        "id": "a",
        "parent": "root",
        "label": "Contabilidad",
        "hue": 239
      },
      {
        "id": "a1",
        "parent": "a",
        "label": "Plan de cuentas"
      },
      {
        "id": "a2",
        "parent": "a",
        "label": "Comprobantes"
      },
      {
        "id": "a3",
        "parent": "a",
        "label": "Estados financieros"
      },
      {
        "id": "b",
        "parent": "root",
        "label": "Facturación",
        "hue": 199
      },
      {
        "id": "b1",
        "parent": "b",
        "label": "Electrónica DIAN"
      },
      {
        "id": "b2",
        "parent": "b",
        "label": "Recurrente"
      },
      {
        "id": "c",
        "parent": "root",
        "label": "Inventario",
        "hue": 38
      },
      {
        "id": "c1",
        "parent": "c",
        "label": "Bodegas"
      },
      {
        "id": "c2",
        "parent": "c",
        "label": "Kardex"
      },
      {
        "id": "d",
        "parent": "root",
        "label": "Nómina",
        "hue": 280
      },
      {
        "id": "d1",
        "parent": "d",
        "label": "Liquidación"
      },
      {
        "id": "d2",
        "parent": "d",
        "label": "Seguridad social"
      }
    ]
  }
}
```

Entre bloques.
