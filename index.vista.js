// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<section class="hero" hidden>
  <div class="hero__texto">
    <p class="hero__kicker">Visor de APIs · InSoft</p>
    <h1 class="hero__titulo">
      Tu API ya está documentada.<br>
      <span class="hero__acento">Solo no lo sabías.</span>
    </h1>
    <p class="hero__lede">
      ISWC Docs lee la configuración que tu backend ya publica y la convierte
      en documentación navegable y probable. Sin instalar nada, sin exportar
      colecciones, sin mantener un segundo catálogo en paralelo.
    </p>
    <div class="hero__acciones">
      <a class="hero__cta hero__cta--principal" href="./docs/">Ver la documentación</a>
      <a class="hero__cta" href="./docs/?s=eyJwYWdlIjoiY29tcGFyYXRpdmEifQ">Frente a Postman</a>
      <a class="hero__cta" href="./view/demo/">Playground de componentes</a>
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

<docs-viewer hidden></docs-viewer>
<iswc-toast placement="bottom-end"></iswc-toast>
`);
