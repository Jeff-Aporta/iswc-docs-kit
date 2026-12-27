// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header class="shell-bar">
  <iswc-button class="shell-bar__menu" id="btnMenu" color="neutral" variant="plain" pill type="button"
             aria-label="Abrir el índice" aria-expanded="false" aria-controls="nav">
    <iswc-icon slot="start" icon="mdi:menu"></iswc-icon>
  </iswc-button>

  <button type="button" class="marca" id="btnInicio" aria-label="ISWC Docs — volver al inicio">
    <span>ISWC Docs</span><span class="marca__acento">2</span>
    <small class="marca__sub">documentación</small>
  </button>

  <div class="shell-bar__fin">
    <iswc-palette-selector id="paleta" aria-label="Elegir paleta" storage-key="is-palette"></iswc-palette-selector>
    <iswc-button id="btnPantallaCompleta" color="neutral" variant="plain" pill type="button"
               aria-label="Abrir esta página en pantalla completa" title="Abrir en pantalla completa">
      <iswc-icon slot="start" icon="mdi:open-in-new"></iswc-icon>
    </iswc-button>
    <iswc-theme-toggle id="tema" dark="true"></iswc-theme-toggle>
  </div>
</header>

<div class="shell-cuerpo">
  <nav class="shell-nav" id="nav" aria-label="Índice de la documentación"></nav>
  <iframe class="doc-frame" id="marco" title="Contenido de la documentación"></iframe>
</div>

<div class="shell-fondo" id="fondoNav" hidden></div>
`);
