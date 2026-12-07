// Catálogo único de secciones: lo usan el router, las pestañas y el menú móvil.
export const SECTIONS = [
  { id: 'diario', load: () => import('../views/diary/diary-view.js') },
  { id: 'crear', load: () => import('../views/create/create-view.js') },
  { id: 'explorar', load: () => import('../views/explore/explore-view.js') },
  { id: 'fisico', load: () => import('../views/guides/physical-view.js') },
  { id: 'escribir', load: () => import('../views/guides/writing-view.js') },
  { id: 'dibujar', load: () => import('../views/guides/drawing-view.js') },
  { id: 'disenar', load: () => import('../views/designer/designer-view.js') },
  { id: 'inspiracion', load: () => import('../views/guides/inspiration-view.js') },
  { id: 'progreso', load: () => import('../views/progress/progress-view.js') },
  { id: 'ajustes', load: () => import('../views/settings/settings-view.js') },
];

export const sectionById = (id) => SECTIONS.find((s) => s.id === id);
