import{createComponent as n,define as d,emitir as v,html as t}from"../../base/componente.js";import{DRIVERS as p,driverMeta as o,readDriver as m,writeDriver as w}from"../../core/driver.js";const c=n(import.meta.url,(s,{value:a},l)=>{const i=a||m();s.append(t`
      <iswc-select
        class="selector"
        size="small"
        value="${i}"
        title="${o(i).detail}"
        aria-label="Presentación de la documentación"
        oniswc-change=${e=>{const r=String(e.target.value??"");w(r),v(l,"docs-driver-change",{driver:o(r).id})}}
      >
        ${p.map(e=>t`<iswc-option value="${e.id}" title="${e.detail}">${e.label}</iswc-option>`)}
      </iswc-select>
    `)},{value:""},"docs-driver-switch");d("docs-driver-switch",c);export{c as DocsDriverSwitch};
