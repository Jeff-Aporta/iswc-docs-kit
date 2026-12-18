const pages = [
  { tag: "inicio", title: "Inicio", page: "pages/inicio.html", icon: "mdi:home-variant-outline", category: "documentacion" },
  { tag: "porque", title: "Por qu\xE9 existe", page: "pages/porque.html", icon: "mdi:help-circle-outline", category: "documentacion" },
  { tag: "comparativa", title: "Frente a Postman", page: "pages/comparativa.html", icon: "mdi:compare-horizontal", category: "documentacion" },
  { tag: "stack", title: "El stack", page: "pages/stack.html", icon: "mdi:layers-triple-outline", category: "documentacion" },
  { tag: "arquitectura", title: "Arquitectura", page: "pages/arquitectura.html", icon: "mdi:sitemap-outline", category: "documentacion" },
  { tag: "estrategias", title: "Estrategias", page: "pages/estrategias.html", icon: "mdi:chess-knight", category: "documentacion" },
  { tag: "empezar", title: "Empezar", page: "pages/empezar.html", icon: "mdi:rocket-launch-outline", category: "documentacion" }
];
const components = [
  { tag: "docs-app", title: "Visor completo", page: "previews/shell/docs-app.html", category: "shell" },
  { tag: "docs-method", title: "M\xE9todo", page: "previews/operation/docs-method.html", category: "atomos" },
  { tag: "docs-path", title: "Ruta", page: "previews/operation/docs-path.html", category: "atomos" },
  { tag: "docs-json", title: "JSON", page: "previews/document/docs-json.html", category: "atomos" },
  { tag: "docs-doc", title: "Markdown", page: "previews/document/docs-doc.html", category: "atomos" },
  { tag: "docs-params", title: "Par\xE1metros", page: "previews/operation/docs-params.html", category: "operacion" },
  { tag: "docs-body", title: "Cuerpo", page: "previews/operation/docs-body.html", category: "operacion" },
  { tag: "docs-responses", title: "Respuestas", page: "previews/operation/docs-responses.html", category: "operacion" },
  { tag: "docs-try", title: "Probar", page: "previews/operation/docs-try.html", category: "operacion" },
  { tag: "docs-operation", title: "Operaci\xF3n", page: "previews/operation/docs-operation.html", category: "operacion" },
  { tag: "docs-tag-group", title: "Grupo de tag", page: "previews/shell/docs-tag-group.html", category: "shell" },
  { tag: "docs-info", title: "Cabecera", page: "previews/shell/docs-info.html", category: "shell" },
  { tag: "docs-home", title: "Portada", page: "previews/shell/docs-home.html", category: "shell" },
  { tag: "docs-server", title: "Servidor", page: "previews/session/docs-server.html", category: "shell" },
  { tag: "docs-auth", title: "Sesi\xF3n", page: "previews/session/docs-auth.html", category: "shell" },
  { tag: "docs-export", title: "Descargas", page: "previews/document/docs-export.html", category: "shell" },
  { tag: "docs-doc-reload", title: "Actualizar documento", page: "previews/document/docs-doc-reload.html", category: "shell" },
  { tag: "docs-doc-actions", title: "Documento (pill)", page: "previews/document/docs-doc-actions.html", category: "shell" },
  { tag: "docs-nav", title: "Barra superior", page: "previews/shell/docs-nav.html", category: "shell" },
  { tag: "docs-viewer", title: "Envoltura de drivers", page: "previews/shell/docs-viewer.html", category: "shell" },
  { tag: "docs-driver-switch", title: "Selector de vista", page: "previews/shell/docs-driver-switch.html", category: "shell" },
  { tag: "docs-layout", title: "Armaz\xF3n de 3 zonas", page: "previews/shell/docs-layout.html", category: "shell" },
  { tag: "docs-book", title: "Visor de hojas", page: "previews/document/docs-book.html", category: "shell" },
  { tag: "docs-minidoc", title: "Visor por vistas", page: "previews/minidoc/docs-minidoc.html", category: "minidoc" },
  { tag: "docs-minidoc-view", title: "Ficha de operaci\xF3n", page: "previews/minidoc/docs-minidoc-view.html", category: "minidoc" },
  { tag: "docs-minidoc-code", title: "Petici\xF3n y respuesta", page: "previews/minidoc/docs-minidoc-code.html", category: "minidoc" }
];
const categories = [
  { id: "documentacion", label: "Documentaci\xF3n" },
  { id: "atomos", label: "\xC1tomos" },
  { id: "operacion", label: "Operaci\xF3n" },
  { id: "shell", label: "Shell" },
  { id: "minidoc", label: "Driver minidoc" }
];
var stdin_default = [...pages, ...components];
export {
  categories,
  components,
  stdin_default as default,
  pages
};
