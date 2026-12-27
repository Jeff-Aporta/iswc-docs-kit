// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<iswc-doc-demo
  brand="ISWC Docs"
  brand-icon="mdi:api"
  brand-href=".//"
  sheets-cache="docs-gallery-sheets"
  storage-key-nav="docs-gallery-nav"
></iswc-doc-demo>

<section id="vistas" aria-labelledby="vistas-titulo">
  <h2 id="vistas-titulo">Vistas</h2>
  <ul>
    <li data-vista="app">
      <a href="app/index.html">Visor app</a>
      <span> — la vista en <code>view/app/</code>, su página en el playground en <code>view/demo/app/index.html</code></span>
    </li>
    <li data-vista="minidoc">
      <a href="minidoc/index.html">Visor minidoc</a>
      <span> — la vista en <code>view/minidoc/</code>, su página en el playground en <code>view/demo/minidoc/index.html</code></span>
    </li>
  </ul>
</section>
<footer class="docs-pie" aria-label="Paleta y modo de la página">
  <iswc-palette-selector></iswc-palette-selector>
  <iswc-theme-toggle></iswc-theme-toggle>
</footer>
<iswc-toast placement="bottom-end"></iswc-toast>
`);
