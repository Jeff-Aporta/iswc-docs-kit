const kit = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@05eda8e3f00f94c94798c449da2f6b82c59a2c6b/dist/cdn/';
await import('../../dist/cdn/js/page-boot.js');
await import('../../dist/cdn/all.min.js');
await import(kit + 'preview/doc-demo-host.min.mjs');
await customElements.whenDefined('iswc-doc-demo');
await document.querySelector('iswc-doc-demo').whenReady();
const { montarGaleria } = await import(kit + 'preview/doc-demo-galeria.min.mjs');
await montarGaleria({ manifest: new URL('manifest.json', location.href), categorias: {} });
