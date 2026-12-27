// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main class="doc doc--inicio">

  <section class="hero">
    <div class="hero__texto">
      <p class="hero__kicker">Visor de APIs · InSoft</p>
      <h1 class="hero__titulo">
        Tu API ya está documentada.<br>
        <span class="hero__acento">Solo no lo sabías.</span>
      </h1>
      <p class="hero__lede">
        ISWC Docs lee la configuración que tu backend ya publica y la
        convierte en documentación navegable y probable. Sin instalar nada,
        sin exportar colecciones, sin mantener un segundo catálogo en paralelo.
      </p>
      <div class="hero__acciones">
        <iswc-button color="brand" data-ir-a="empezar">
          <iswc-icon slot="start" icon="mdi:rocket-launch-outline"></iswc-icon>
          Empezar
        </iswc-button>
        <iswc-button variant="outlined" color="neutral" data-ir-a="comparativa">
          <iswc-icon slot="start" icon="mdi:compare-horizontal"></iswc-icon>
          Frente a Postman
        </iswc-button>
      </div>
    </div>

    <figure class="hero__video">
      <iframe
        class="hero__video-frame"
        src="https://www.youtube-nocookie.com/embed/k0XcnhHQlzc"
        title="Vídeo de presentación de ISWC Docs"
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
      ></iframe>
      <figcaption>
        Presentación ·
        <a href="https://youtu.be/k0XcnhHQlzc" rel="noopener noreferrer" target="_blank">YouTube</a>
      </figcaption>
    </figure>
  </section>

  <section class="seccion">
    <h2>Qué hace, en una frase por pieza</h2>
    <div class="rejilla">
      <article class="tarjeta">
        <iswc-icon class="tarjeta__icono" icon="mdi:link-variant"></iswc-icon>
        <h3 class="tarjeta__titulo">Se conecta con un enlace</h3>
        <p>
          <code>?conn=</code> lleva la base de la API dentro del propio
          enlace. Quien lo abre ve tu API, no un formulario de configuración.
        </p>
      </article>
      <article class="tarjeta">
        <iswc-icon class="tarjeta__icono" icon="mdi:play-circle-outline"></iswc-icon>
        <h3 class="tarjeta__titulo">Prueba en el sitio</h3>
        <p>
          Cada endpoint trae sus parámetros, su cuerpo de ejemplo y un botón.
          La respuesta se enseña con estado, tiempo y tamaño.
        </p>
      </article>
      <article class="tarjeta">
        <iswc-icon class="tarjeta__icono" icon="mdi:shield-key-outline"></iswc-icon>
        <h3 class="tarjeta__titulo">Respeta la sesión</h3>
        <p>
          Login contra el orquestador o un JWT pegado a mano. El token vive en
          la pestaña y muere con ella.
        </p>
      </article>
      <article class="tarjeta">
        <iswc-icon class="tarjeta__icono" icon="mdi:share-variant-outline"></iswc-icon>
        <h3 class="tarjeta__titulo">Se comparte por URL</h3>
        <p>
          Sección, endpoint abierto, pestaña y búsqueda viajan en la query.
          Un enlace reabre exactamente lo que querías enseñar.
        </p>
      </article>
    </div>
  </section>

  <section class="seccion">
    <h2>Lo que cuesta</h2>
    <div class="cifras">
      <div class="cifra">
        <span class="cifra__valor">0</span>
        <span class="cifra__etiqueta">instalaciones para quien lo usa</span>
      </div>
      <div class="cifra">
        <span class="cifra__valor">0</span>
        <span class="cifra__etiqueta">dependencias de runtime en el navegador</span>
      </div>
      <div class="cifra">
        <span class="cifra__valor">16</span>
        <span class="cifra__etiqueta">componentes, cada uno con su CSS aparte</span>
      </div>
      <div class="cifra">
        <span class="cifra__valor">131</span>
        <span class="cifra__etiqueta">pruebas que corren sin navegador</span>
      </div>
    </div>
    <p>
      No hay React, no hay MUI y no hay Babel en el navegador. El
      <a data-ir-a="stack">stack</a> es TypeScript compilado a módulos ES
      planos y web components sobre el kit <code>is-*</code>.
    </p>
  </section>

  <section class="seccion">
    <h2>Por dónde seguir</h2>
    <div class="rejilla">
      <button type="button" class="tarjeta tarjeta--enlace" data-ir-a="porque">
        <iswc-icon class="tarjeta__icono" icon="mdi:help-circle-outline"></iswc-icon>
        <h3 class="tarjeta__titulo">Por qué existe</h3>
        <p>El problema real: documentación que se desincroniza del código.</p>
      </button>
      <button type="button" class="tarjeta tarjeta--enlace" data-ir-a="comparativa">
        <iswc-icon class="tarjeta__icono" icon="mdi:compare-horizontal"></iswc-icon>
        <h3 class="tarjeta__titulo">Frente a Postman</h3>
        <p>Qué gana y qué pierde comparado con Postman y con Swagger UI.</p>
      </button>
      <button type="button" class="tarjeta tarjeta--enlace" data-ir-a="arquitectura">
        <iswc-icon class="tarjeta__icono" icon="mdi:sitemap-outline"></iswc-icon>
        <h3 class="tarjeta__titulo">Arquitectura</h3>
        <p>Cómo viaja un dato desde el backend hasta la tarjeta que se pinta.</p>
      </button>
      <button type="button" class="tarjeta tarjeta--enlace" data-ir-a="estrategias">
        <iswc-icon class="tarjeta__icono" icon="mdi:chess-knight"></iswc-icon>
        <h3 class="tarjeta__titulo">Estrategias</h3>
        <p>Las decisiones que sostienen el proyecto y el porqué de cada una.</p>
      </button>
      <button type="button" class="tarjeta tarjeta--enlace" data-ir-a="docs-app">
        <iswc-icon class="tarjeta__icono" icon="mdi:application-outline"></iswc-icon>
        <h3 class="tarjeta__titulo">Verlo funcionando</h3>
        <p>El visor completo, con una API de muestra que responde de verdad.</p>
      </button>
      <button type="button" class="tarjeta tarjeta--enlace" data-ir-a="empezar">
        <iswc-icon class="tarjeta__icono" icon="mdi:rocket-launch-outline"></iswc-icon>
        <h3 class="tarjeta__titulo">Empezar</h3>
        <p>Conectar tu API, embeberlo en un host o levantarlo en local.</p>
      </button>
    </div>
  </section>

</main>
`);
