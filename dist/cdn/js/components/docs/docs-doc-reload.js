import{createComponent as i,define as r,emitir as a,html as t}from"../../base/componente.js";const o=i(import.meta.url,(c,l,e)=>{c.append(t`
      <iswc-button
        class="btn"
        variant="plain"
        color="neutral"
        aria-label="Actualizar documentación"
        title="Actualizar desde el servidor (ignora cache local de 24 h)"
        oniswc-click=${()=>a(e,"docs-doc-reload",null)}
      >
        <iswc-icon icon="mdi:refresh"></iswc-icon>
      </iswc-button>
    `)},{},"docs-doc-reload");r("docs-doc-reload",o);export{o as DocsDocReload};
