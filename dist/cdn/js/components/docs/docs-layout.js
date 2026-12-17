import{adoptCss as l,precargarCss as d,define as h,html as u,emitir as p}from"../../base/componente.js";import{caducarPrefsSiCambioBuild as m}from"../../core/prefs.js";m();const f=[{sel:".split-externo",pct:18},{sel:".split-interno",pct:22}],b=40,v="(max-width: 87.5rem)",w="(max-width: 60rem)";class r extends HTMLElement{#i;#t=null;#e=null;#s=()=>this.#c();constructor(){super(),this.#i=this.attachShadow({mode:"open"})}connectedCallback(){this.#l(),typeof matchMedia=="function"&&(this.#t=matchMedia(v),this.#e=matchMedia(w),this.#t.addEventListener("change",this.#s),this.#e.addEventListener("change",this.#s)),this.#c(),this.#r()}disconnectedCallback(){this.#t?.removeEventListener("change",this.#s),this.#e?.removeEventListener("change",this.#s),this.#t=this.#e=null}#r(){const t=()=>{for(const{sel:i,pct:n}of f){const e=this.#i.querySelector(i);if(!e)continue;const s=e.getBoundingClientRect().width;if(s<1)continue;const o=Number(e.getAttribute("position-in-pixels"));Number.isFinite(o)&&o>b||(e.positionInPixels=Math.round(s*n/100))}};typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>t()):setTimeout(t,0)}get#n(){return this.#t?.matches??!1}get#a(){return this.#e?.matches??!1}#o=new Set;abrir(t){const i=this.#i.querySelector(`iswc-drawer[data-lado="${t}"]`);i&&(i.open=!0)}alternar(t){if(t==="inicio"?this.#a:this.#n){this.abrir(t);return}this.#o.has(t)?this.#o.delete(t):this.#o.add(t),this.#c()}#c(){const t=[["inicio",this.#a],["fin",this.#n]];for(const[i,n]of t){const e=this.#i.querySelector(n?`iswc-drawer[data-lado="${i}"] .hueco`:`.hueco-${i}`),s=this.#i.querySelector(`slot[name="${i}"]`);e&&s&&s.parentElement!==e&&e.append(s);const o=this.#i.querySelector(`iswc-split-panel[data-zona="${i}"]`),a=n||this.#o.has(i);o&&(a?o.setAttribute("collapse",i==="inicio"?"start":"end"):o.removeAttribute("collapse"));const c=this.#i.querySelector(`.hamburguesa-${i}`);c&&c.setAttribute("aria-pressed",String(!a))}p(this,"docs-layout-modo",{inicio:this.#a?"cajon":"panel",fin:this.#n?"cajon":"panel"})}#l(){this.#i.replaceChildren(),this.#i.append(u`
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
    `),l(this.#i,import.meta.url,"docs-layout")}}d(import.meta.url,"docs-layout"),h("docs-layout",r);export{r as DocsLayout};
