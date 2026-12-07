// Catálogo único de secciones: lo usan el router, las pestañas y el menú móvil.
export const SECTIONS = [
  { id: 'diario', load: () => import('../views/diary/diary-view.js') },
  { id: 'crear', phase: 2 },
  { id: 'explorar', phase: 2 },
  { id: 'fisico', phase: 3 },
  { id: 'escribir', phase: 3 },
  { id: 'dibujar', phase: 3 },
  { id: 'disenar', phase: 4 },
  { id: 'inspiracion', phase: 3 },
  { id: 'progreso', phase: 3 },
  { id: 'ajustes', phase: 2 },
];

export const sectionById = (id) => SECTIONS.find((s) => s.id === id);
