// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
  <main class="doc">

    <header class="doc__head">
      <p class="doc__kicker">Stack</p>
      <h1 class="doc__title">TypeScript sin bundler, web components sin framework</h1>
      <p class="doc__lede">
        El único runtime es el navegador. No hay React, no hay MUI y no hay Babel
        compilando en cada carga. Lo que el navegador recibe son módulos ES
        planos y hojas de estilo normales.
      </p>
    </header>

    <section class="seccion">
      <h2>El cambio frente al visor anterior</h2>
      <div class="tabla">
        <table>
          <thead>
            <tr>
              <th scope="col">Capa</th>
              <th scope="col">Antes (React)</th>
              <th scope="col">Ahora</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Interfaz</th>
              <td>React 18 + MUI 5 + Emotion</td>
              <td>Web components vanilla + kit <code>is-*</code> por CDN</td>
            </tr>
            <tr>
              <th scope="row">Transpilación</th>
              <td>Babel <strong>en el navegador</strong></td>
              <td>esbuild en build; el navegador recibe ESM plano</td>
            </tr>
            <tr>
              <th scope="row">Fuente</th>
              <td><code>.jsx</code></td>
              <td><code>.ts</code> — solo se borran los tipos, sin empaquetar</td>
            </tr>
            <tr>
              <th scope="row">Estilos</th>
              <td>Emotion <code>sx</code> + un <code>.css</code> global</td>
              <td>Un <code>.css</code> hermano por componente, en su shadow</td>
            </tr>
            <tr>
              <th scope="row">Estado</th>
              <td>Context + hooks repartidos</td>
              <td>Un solo dueño (<code>docs-app</code>), hijos controlados</td>
            </tr>
            <tr>
              <th scope="row">Distribución</th>
              <td>4 bundles + vendor CJS</td>
              <td><code>dist/cdn/</code> plano: un <code>.js</code> y un <code>.css</code> por módulo</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="seccion">
      <h2>El build: transpila, no empaqueta</h2>
      <p>
        <code>agents/scripts/build.ts</code> pasa cada <code>.ts</code> por esbuild de
        forma independiente. esbuild solo le quita los tipos y lo minifica: no
        resuelve dependencias, no hace tree-shaking, no produce un bundle.
      </p>
      <p>
        La salida se <strong>aplana</strong> a un único directorio, y los imports
        relativos se reescriben para que todo módulo sea hermano de todos. Eso es
        lo que permite servir <code>dist/cdn/</code> desde cualquier sitio — un
        CDN, un worker, una carpeta — sin que nada tenga que resolver rutas.
      </p>
      <div class="diagrama">
        <iswc-flowchart open-on-click>
          <script type="application/json">
            {
              "flowchart": {
                "title": "De la fuente al navegador",
                "subtitle": "sin bundler y sin paso de transpilación en runtime",
                "direction": "LR",
                "groups": [
                  { "id": "g-src", "name": "Fuente", "hue": 199 },
                  { "id": "g-build", "name": "Build", "hue": 38 },
                  { "id": "g-out", "name": "Publicado", "hue": 160 }
                ],
                "nodes": [
                  { "id": "ts", "label": "src/**/*.ts", "shape": "cylinder", "group": "g-src",
                    "desc": "Dominio en \`js/\`, componentes en \`components/docs/\`." },
                  { "id": "css", "label": "docs-x.css hermano", "shape": "cylinder", "group": "g-src",
                    "desc": "Un archivo por componente. Nunca dentro del \`.ts\`." },
                  { "id": "esb", "label": "esbuild por archivo", "group": "g-build",
                    "desc": "Borra tipos y minifica. **No** empaqueta ni resuelve dependencias." },
                  { "id": "flat", "label": "Aplanar imports", "shape": "hexagon", "group": "g-build",
                    "desc": "\`../../js/x.js\` → \`./x.js\`. En dist todos son hermanos." },
                  { "id": "dist", "label": "dist/cdn/ plano", "shape": "cylinder", "group": "g-out",
                    "desc": "Un \`.js\` y un \`.css\` por módulo, todos al mismo nivel." },
                  { "id": "nav", "label": "Navegador", "shape": "stadium", "group": "g-out",
                    "desc": "\`<script type=\\"module\\">\` nativo. Cero transpilación." }
                ],
                "edges": [
                  { "from": "ts", "to": "esb" },
                  { "from": "esb", "to": "flat" },
                  { "from": "flat", "to": "dist" },
                  { "from": "css", "to": "dist", "label": "se copia", "kind": "dashed" },
                  { "from": "dist", "to": "nav", "label": "ESM nativo" }
                ]
              }
            }
          </script>
        </iswc-flowchart>
        <p class="diagrama__pie">
          El <code>.css</code> no pasa por el compilador de TypeScript: se
          minifica y se copia al lado de su módulo. Ese emparejamiento es el
          contrato del que vive <code>adoptCss</code>.
        </p>
      </div>
    </section>

    <section class="seccion">
      <h2>El contrato del CSS</h2>
      <p>
        Cada componente tiene su hoja hermana. El módulo la reclama con
        <code>adoptCss(shadow, import.meta.url)</code>, que deriva
        <code>docs-operation.css</code> de <code>docs-operation.js</code> — nadie tiene
        que declarar la relación en ningún sitio.
      </p>
      <pre><code>src/components/docs/docs-operation.ts
src/components/docs/docs-operation.css
        ↓ build
dist/cdn/components/docs/docs-operation.js
dist/cdn/docs-operation.css</code></pre>
      <p>
        La hoja se aplica como <code>CSSStyleSheet</code> construida y cacheada
        por URL, no como <code>&lt;link&gt;</code>. Es una diferencia que se ve:
        un <code>&lt;link&gt;</code> dentro de un shadow root no bloquea el
        pintado de ese shadow, así que el navegador pinta sin estilos y recoloca
        al resolver la hoja. Con decenas de shadow roots eso es un parpadeo
        visible en cada cambio de sección.
      </p>
      <div class="nota">
        <p>
          <strong>Regla dura:</strong> el CSS nunca vive dentro del
          <code>.ts</code>. Metido en una constante no se minifica aparte, no se
          cachea aparte y ninguna herramienta de CSS lo ve. Es un error que este
          proyecto heredó de un hermano y que hoy vigila una prueba.
        </p>
      </div>
    </section>

    <section class="seccion">
      <h2>Las piezas</h2>
      <div class="rejilla">
        <article class="tarjeta">
          <iswc-icon class="tarjeta__icono" icon="mdi:language-typescript"></iswc-icon>
          <h3 class="tarjeta__titulo">TypeScript estricto</h3>
          <p>
            <code>strict</code> + <code>noUncheckedIndexedAccess</code>. Los tipos
            son ambiente (<code>src/types/</code>): visibles sin importar nada.
          </p>
        </article>
        <article class="tarjeta">
          <iswc-icon class="tarjeta__icono" icon="mdi:web"></iswc-icon>
          <h3 class="tarjeta__titulo">Web components</h3>
          <p>
            Shadow DOM y <code>customElements</code> nativos. Un componente es
            una clase que pinta, sin ciclo de vida de framework.
          </p>
        </article>
        <article class="tarjeta">
          <iswc-icon class="tarjeta__icono" icon="mdi:package-variant-closed"></iswc-icon>
          <h3 class="tarjeta__titulo">Kit <code>is-*</code> por CDN</h3>
          <p>
            Botones, diálogos, campos, tablas, toasts e iconos ya resueltos. No
            se reinventa ninguno.
          </p>
        </article>
        <article class="tarjeta">
          <iswc-icon class="tarjeta__icono" icon="mdi:flash-outline"></iswc-icon>
          <h3 class="tarjeta__titulo">esbuild</h3>
          <p>
            Única dependencia de build junto a TypeScript y jsdom. El build
            entero tarda menos de un segundo.
          </p>
        </article>
        <article class="tarjeta">
          <iswc-icon class="tarjeta__icono" icon="mdi:test-tube"></iswc-icon>
          <h3 class="tarjeta__titulo"><code>deno test</code></h3>
          <p>
            Sin runner externo. Las pruebas corren contra
            <code>dist/cdn/</code>: lo que rompe en producción es el artefacto.
          </p>
        </article>
        <article class="tarjeta">
          <iswc-icon class="tarjeta__icono" icon="mdi:palette-swatch-outline"></iswc-icon>
          <h3 class="tarjeta__titulo">Tokens del kit</h3>
          <p>
            Todo el color sale de <code>--iswc-*</code>. Cambiar de tema o de
            paleta recorre el visor entero sin tocar un componente.
          </p>
        </article>
      </div>
    </section>

    <section class="seccion">
      <h2>Lo que se ejecuta</h2>
      <pre><code>deno install
deno task build      # src/**.ts → dist/cdn/*.js (+ *.css copiados)
deno task dev        # el mismo build en watch
deno task check  # tsc --noEmit
deno task test           # build + deno test tests/</code></pre>
      <p>
        Dos archivos quedan fuera del pipeline de TypeScript a propósito:
        <code>src/js/boot.ts</code> y <code>src/js/hojas.ts</code>. Corren
        síncronos en <code>&lt;head&gt;</code>, antes de que exista ningún módulo,
        para aplicar el tema y preparar la caché de hojas sin parpadeo.
      </p>
      <div class="rejilla">
        <button type="button" class="tarjeta tarjeta--enlace" data-ir-a="arquitectura">
          <iswc-icon class="tarjeta__icono" icon="mdi:sitemap-outline"></iswc-icon>
          <h3 class="tarjeta__titulo">Arquitectura</h3>
          <p>Cómo se reparten las capas y cómo viaja un dato hasta la pantalla.</p>
        </button>
        <button type="button" class="tarjeta tarjeta--enlace" data-ir-a="estrategias">
          <iswc-icon class="tarjeta__icono" icon="mdi:chess-knight"></iswc-icon>
          <h3 class="tarjeta__titulo">Estrategias</h3>
          <p>Por qué el estado tiene un solo dueño y cuándo se repinta a medias.</p>
        </button>
      </div>
    </section>

  </main>
`);
