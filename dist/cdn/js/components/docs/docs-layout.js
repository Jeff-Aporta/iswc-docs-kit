import{adoptCss as r,precargarCss as d,define as h,html as u,emitir as p}from"../../base/componente.js";import{caducarPrefsSiCambioBuild as m}from"../../core/prefs.js";m();const f=[{sel:".split-externo",pct:18},{sel:".split-interno",pct:22}],b=40,w="(max-width: 87.5rem)",v="(max-width: 60rem)";class l extends HTMLElement{#i;#t=null;#e=null;#s=()=>this.#c();constructor(){super(),this.#i=this.attachShadow({mode:"open"})}connectedCallback(){this.#r(),typeof matchMedia=="function"&&(this.#t=matchMedia(w),this.#e=matchMedia(v),this.#t.addEventListener("change",this.#s),this.#e.addEventListener("change",this.#s)),this.#c(),this.#l()}disconnectedCallback(){this.#t?.removeEventListener("change",this.#s),this.#e?.removeEventListener("change",this.#s),this.#t=this.#e=null}#l(){requestAnimationFrame(()=>{for(const{sel:t,pct:i}of f){const e=this.#i.querySelector(t);if(!e)continue;const s=e.getBoundingClientRect().width;if(s<1)continue;const a=Number(e.getAttribute("position-in-pixels"));Number.isFinite(a)&&a>b||(e.positionInPixels=Math.round(s*i/100))}})}get#n(){return this.#t?.matches??!1}get#o(){return this.#e?.matches??!1}#a=new Set;abrir(t){const i=this.#i.querySelector(`iswc-drawer[data-lado="${t}"]`);i&&(i.open=!0)}alternar(t){if(t==="inicio"?this.#o:this.#n){this.abrir(t);return}this.#a.has(t)?this.#a.delete(t):this.#a.add(t),this.#c()}#c(){const t=[["inicio",this.#o],["fin",this.#n]];for(const[i,e]of t){const s=this.#i.querySelector(e?`iswc-drawer[data-lado="${i}"] .hueco`:`.hueco-${i}`),a=this.#i.querySelector(`slot[name="${i}"]`);s&&a&&a.parentElement!==s&&s.append(a);const n=this.#i.querySelector(`iswc-split-panel[data-zona="${i}"]`),o=e||this.#a.has(i);n&&(o?n.setAttribute("collapse",i==="inicio"?"start":"end"):n.removeAttribute("collapse"));const c=this.#i.querySelector(`.hamburguesa-${i}`);c&&c.setAttribute("aria-pressed",String(!o))}p(this,"docs-layout-modo",{inicio:this.#o?"cajon":"panel",fin:this.#n?"cajon":"panel"})}#r(){this.#i.replaceChildren(),this.#i.append(u`
      <header class="cabecera">
        <iswc-button
          class="hamburguesa hamburguesa-inicio"
          variant="plain"
          size="small"
          aria-label="Mostrar u ocultar el panel izquierdo"
          oniswc-click=${()=>this.alternar("inicio")}
        ><iswc-icon icon="mdi:dock-left"></iswc-icon></iswc-button>

        <div class="cabecera-slot"><slot name="cabecera"></slot></div>

        <iswc-button
          class="hamburguesa hamburguesa-fin"
          variant="plain"
          size="small"
          aria-label="Mostrar u ocultar el panel derecho"
          oniswc-click=${()=>this.alternar("fin")}
        ><iswc-icon icon="mdi:dock-right"></iswc-icon></iswc-button>
      </header>

      <iswc-split-panel class="split-externo" data-zona="inicio" position="18" snap="14% 18% 24%" snap-threshold="16" max-size="33%" storage-key="docs:split:inicio">
        <div slot="start" class="lateral hueco-inicio"><slot name="inicio"></slot></div>
        <div slot="end" class="resto">
          <iswc-split-panel
            class="split-interno"
            data-zona="fin"
            primary="end"
            position="22"
            snap="18% 22% 30%"
            snap-threshold="16"
            storage-key="docs:split:fin:v3"
          >
            <div slot="start" class="centro"><slot name="centro"></slot></div>
            <div slot="end" class="lateral hueco-fin"><slot name="fin"></slot></div>
          </iswc-split-panel>
        </div>
      </iswc-split-panel>

      <iswc-drawer data-lado="inicio" placement="start" label="Endpoints"><div class="hueco"></div></iswc-drawer>
      <iswc-drawer data-lado="fin" placement="end" label="Petición y respuesta"><div class="hueco"></div></iswc-drawer>
    `),r(this.#i,import.meta.url,"docs-layout")}}d(import.meta.url,"docs-layout"),h("docs-layout",l);export{l as DocsLayout};
