const s="docs-dialog-host-css",r=`
  .docs-confirmar-texto {
    margin: 0 0 0.75rem;
    font-size: 0.9375rem;
    line-height: 1.55;
    color: var(--iswc-text);
  }
  .docs-confirmar-url {
    display: block;
    margin: 0 0 0.25rem;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--iswc-border-soft);
    border-radius: var(--iswc-radius, .25em);
    background: var(--iswc-code-bg);
    color: var(--iswc-text);
    font-family: var(--iswc-font-mono);
    font-size: 0.75rem;
    line-height: 1.45;
    overflow-wrap: anywhere;
  }
  .docs-confirmar-acciones {
    display: flex;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 0.5rem;
    width: 100%;
  }
  iswc-dialog.docs-dialog-try,
  iswc-dialog.docs-dialog-confirm {
    --iswc-dialog-width: min(52rem, calc(100vw - 2rem));
    --iswc-dialog-spacing: 1.1rem;
    --spacing: var(--iswc-dialog-spacing);
  }
  iswc-dialog.docs-dialog-try docs-try {
    display: block;
    min-width: 0;
  }
`;function a(){if(typeof document>"u"||document.getElementById(s))return;const t=document.createElement("style");t.id=s,t.textContent=r,document.head.appendChild(t)}function c(t){a();const e=document.createElement("iswc-dialog");e.setAttribute("label",t.label),e.setAttribute("light-dismiss",""),t.className&&e.classList.add(...t.className.split(/\s+/).filter(Boolean));const o=t.width||"min(52rem, calc(100vw - 2rem))";e.setAttribute("width",o),e.style.setProperty("--iswc-dialog-width",o),e.style.setProperty("--spacing","var(--iswc-dialog-spacing)"),e.append(t.content),e.addEventListener("iswc-after-hide",n=>{n.target===e&&e.remove()}),document.body.appendChild(e);const i=e;return typeof i.show=="function"?i.show():i.open=!0,e}export{a as ensureDialogHostStyles,c as openHostDialog};
