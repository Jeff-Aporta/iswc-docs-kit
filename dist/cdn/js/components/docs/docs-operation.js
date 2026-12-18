import{adoptCss as h,precargarCss as v,define as $,html as n,emitir as u}from"../../base/componente.js";import{operationRequiresBearer as b,operationPermission as f,operationController as g,jsonPretty as w}from"../../dominio/openapi.js";import{buildOperationSequence as y}from"../../dominio/operacion-secuencia.js";import{OP_TAB_DEFAULT as T}from"../../core/url-state.js";import"./docs-method.js";import"./docs-path.js";import"./docs-try.js";import"./docs-responses.js";import"./docs-doc.js";import"./docs-json.js";const q=[{id:"try",label:"Probar",icon:"mdi:play-circle-outline"},{id:"examples",label:"Respuestas",icon:"mdi:reply-outline"},{id:"doc",label:"Doc",icon:"mdi:book-open-page-variant"}];class E extends HTMLElement{#t;#e={op:null,spec:null,serverBase:"",authEnabled:!1,docMd:"",abierto:!1,tab:T};#s=null;#o=!1;constructor(){super(),this.#t=this.attachShadow({mode:"open"})}connectedCallback(){this.#a()}get props(){return this.#e}set props(e){const t={...this.#e};if(this.#e={...this.#e,...e??{}},!this.isConnected)return;if(t.op!==this.#e.op||t.spec!==this.#e.spec||t.abierto!==this.#e.abierto){this.#o=!1,this.#a();return}(t.tab!==this.#e.tab||t.serverBase!==this.#e.serverBase)&&this.#n()}#i(){const{op:e,spec:t,serverBase:s,authEnabled:r,docMd:a,tab:i}=this.#e;if(!e)return null;if(i==="doc"){const o=document.createElement("docs-doc");return o.props={markdown:a||e.description||"",vacio:"Esta operaci\xF3n no trae documentaci\xF3n en el documento."},o}if(i==="examples"){const o=document.createElement("docs-responses");o.props={responses:e.responses??null};const p=e.requestBody?.content?.["application/json"]?.schema;if(!p)return o;const d=document.createElement("docs-json");return d.props={value:w(p),maxHeight:"20rem"},n`
        <div class="ejemplos">
          <section>
            <h4 class="subtitulo">Cuerpo esperado (schema)</h4>
            ${d}
          </section>
          <section>
            <h4 class="subtitulo">Respuestas</h4>
            ${o}
          </section>
        </div>
      `}const c=document.createElement("docs-try");return c.props={op:e,spec:t,serverBase:s,authEnabled:r},c.addEventListener("docs-need-login",o=>u(this,"docs-need-login",o.detail)),c}#n(){const e=this.#s;if(!e)return;const{tab:t}=this.#e;for(const r of e.parentElement?.querySelectorAll(".pestana")??[])r.toggleAttribute("selected",r.dataset.tab===t);e.replaceChildren();const s=this.#i();s&&e.append(s),this.#o=!0}#r(e){if(typeof customElements>"u")return null;const t=customElements.get("iswd-sequence-diagram")?"iswd-sequence-diagram":customElements.get("iswc-sequence-diagram")?"iswc-sequence-diagram":"";if(!t)return null;const{spec:s}=this.#e,r=y({method:e.method,path:e.path,summary:e.summary??"",controller:g(e),session:b(e,s),permission:f(e),responses:e.responses??{}}),a=document.createElement(t);a.setAttribute("diagram-style","paradigm"),a.setAttribute("open-on-click","");const i=document.createElement("script");return i.type="application/json",i.textContent=JSON.stringify(r).replace(/</g,"\\u003c"),a.append(i),a}#a(){const{op:e,spec:t,abierto:s,authEnabled:r,tab:a}=this.#e;if(this.#t.replaceChildren(),this.#s=null,!e){h(this.#t,import.meta.url,"docs-operation");return}const i=r&&b(e,t),c=f(e),o=g(e),p=this.#r(e),d=document.createElement("docs-method");d.props={method:e.method};const m=document.createElement("docs-path");m.props={path:e.path},this.#t.append(n`
      <iswc-details
        class="tarjeta"
        variant="outlined"
        data-method="${e.method}"
        ${s?"open":""}
        oniswc-show=${()=>u(this,"docs-op-toggle",{operationId:e.operationId,abierto:!0})}
        oniswc-hide=${()=>u(this,"docs-op-toggle",{operationId:e.operationId,abierto:!1})}
      >
        <div slot="summary" class="resumen">
          ${d}
          ${i?n`
                <span class="candado" title="Requiere Authorization: Bearer &lt;JWT&gt;" aria-label="Requiere sesión">
                  <iswc-icon icon="mdi:lock-outline"></iswc-icon>
                </span>
              `:null}
          ${m}
          <span class="sumario">${e.summary??""}</span>
          ${e.deprecated?n`<iswc-tag color="warning" variant="outlined" class="obsoleta">obsoleta</iswc-tag>`:null}
        </div>

        ${s?n`
              <div class="cuerpo">
                ${e.description&&e.summary&&e.description!==e.summary?n`<p class="descripcion">${e.description}</p>`:null}

                <div class="acceso">
                  <span class="dato">
                    <span class="etiqueta">Sesión</span>
                    ${i?"Bearer JWT":"p\xFAblica"}
                  </span>
                  ${c?n`<span class="dato"><span class="etiqueta">Permiso</span>${c}</span>`:null}
                  ${o?n`<span class="dato"><span class="etiqueta">Controller</span>${o}</span>`:null}
                </div>

                ${p?n`
                      <section class="flujo">
                        <h4 class="subtitulo">Flujo</h4>
                        ${p}
                      </section>
                    `:null}

                <nav class="pestanas" role="tablist">
                  ${q.map(l=>n`
                      <button
                        type="button"
                        class="pestana"
                        role="tab"
                        data-tab="${l.id}"
                        ${l.id===a?"selected":""}
                        aria-selected="${l.id===a?"true":"false"}"
                        onclick=${()=>u(this,"docs-op-tab",{operationId:e.operationId,tab:l.id})}
                      >
                        <iswc-icon icon="${l.icon}"></iswc-icon>
                        ${l.label}
                      </button>
                    `)}
                </nav>

                <div class="zona-pestana"></div>
              </div>
            `:null}
      </iswc-details>
    `),this.#s=this.#t.querySelector(".zona-pestana"),s&&!this.#o&&this.#n(),h(this.#t,import.meta.url,"docs-operation")}}v(import.meta.url,"docs-operation"),$("docs-operation",E);export{E as DocsOperation};
