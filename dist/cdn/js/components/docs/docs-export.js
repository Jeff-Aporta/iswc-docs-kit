import{createComponent as m,define as p,html as r,avisar as n}from"../../base/componente.js";import{buildExportFormats as u,downloadText as w}from"../../dominio/export.js";const c=m(import.meta.url,(s,{spec:a,config:d})=>{const i=u(a,d??{});i.length&&s.append(r`
      <iswc-dropdown
        class="menu"
        placement="bottom-end"
        oniswc-select=${e=>{const l=e.detail?.item?.getAttribute("value"),t=i.find(o=>o.id===l);t&&(async()=>{try{t.id==="postman"&&n("Generando Postman (diagramas \u2192 PNG)\u2026","brand");const o=await Promise.resolve(t.build());w(t.filename,o),n(`Descargado: ${t.filename}`,"success")}catch(o){n(`No se pudo generar el archivo: ${o?.message??o}`,"danger")}})()}}
      >
        <iswc-button slot="trigger" variant="plain" color="neutral" aria-label="Descargar documento" title="Descargar documento">
          <iswc-icon icon="mdi:download-outline"></iswc-icon>
        </iswc-button>
        ${i.map(e=>r`
            <iswc-dropdown-item value="${e.id}">
              <iswc-icon slot="icon" icon="${e.icon}"></iswc-icon>
              ${e.label}
            </iswc-dropdown-item>
          `)}
      </iswc-dropdown>
    `)},{spec:null,config:{}},"docs-export");p("docs-export",c);export{c as DocsExport};
