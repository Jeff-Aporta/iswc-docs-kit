import{createComponent as d,define as v,html as o,emitir as m}from"../../base/componente.js";import{normalizeServerBase as u}from"../../core/server-base.js";const n=d(import.meta.url,(a,{value:c,options:l},p)=>{const r=(l??[]).filter(Boolean),s=String(c??""),i=e=>{const t=u(e);t!==s&&m(p,"docs-server-change",{serverBase:t})};a.append(o`
      <div class="barra">
        <label class="etiqueta" for="server">Servidor</label>
        <iswc-input
          id="server"
          class="campo"
          full-width
          spellcheck="false"
          placeholder="https://host/api"
          value="${s}"
          oniswc-change=${e=>i(String(e.target.value??""))}
        ></iswc-input>
        ${r.length>1?o`
              <iswc-dropdown
                class="atajos"
                oniswc-select=${e=>{const t=e.detail?.item;t&&i(t.getAttribute("value")??"")}}
              >
                <iswc-button slot="trigger" variant="outlined" color="neutral" with-caret>Conocidos</iswc-button>
                ${r.map(e=>o`
                    <iswc-dropdown-item type="checkbox" value="${e}" ${e===s?"checked":""}>
                      ${e}
                    </iswc-dropdown-item>
                  `)}
              </iswc-dropdown>
            `:null}
      </div>
    `)},{value:"",options:[]},"docs-server");v("docs-server",n);export{n as DocsServer};
