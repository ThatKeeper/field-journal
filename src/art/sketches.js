// Ilustraciones originales en SVG, dibujadas como trazos de lápiz.
// Todas usan currentColor y el filtro #pencil definido en index.html,
// así heredan el color de tinta del contexto y tienen un borde irregular.

const svg = (viewBox, body, cls = '') =>
  `<svg class="sketch ${cls}" viewBox="${viewBox}" aria-hidden="true" focusable="false"><g filter="url(#pencil)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;

// Iconos de sección (48×48)
export const icons = {
  diario: svg('0 0 48 48', `
    <path d="M5 12 Q15 8.5 24 13 Q33 8.5 43 12 V38 Q33 34.5 24 39 Q15 34.5 5 38 Z" stroke-width="1.8"/>
    <path d="M24 13 V39" stroke-width="1.4"/>
    <path d="M9 18 Q15 16.5 20 18.5 M9 23 Q15 21.5 20 23.5 M9 28 Q14 26.8 19 28.2 M28 18.5 Q33 16.5 39 18 M28 23.5 Q33 21.5 39 23" stroke-width="1" opacity=".7"/>`),
  crear: svg('0 0 48 48', `
    <path d="M11 38 L13 30.5 L33.5 10 L38.5 15 L18 35.5 Z" stroke-width="1.8"/>
    <path d="M30.5 13 L35.5 18 M13 30.5 L18 35.5" stroke-width="1.3"/>
    <path d="M8 42 Q18 40 26 42.5 T42 41.5" stroke-width="1.1" opacity=".7"/>`),
  explorar: svg('0 0 48 48', `
    <circle cx="24" cy="24" r="16.5" stroke-width="1.8"/>
    <circle cx="24" cy="24" r="13" stroke-width=".8" opacity=".6"/>
    <path d="M24 11.5 L27.5 24 L24 36.5 L20.5 24 Z" stroke-width="1.4"/>
    <path d="M24 11.5 L27.5 24 L20.5 24 Z" fill="currentColor" stroke-width=".8" opacity=".55"/>
    <path d="M24 5 V8 M24 40 V43 M5 24 H8 M40 24 H43" stroke-width="1.3"/>`),
  fisico: svg('0 0 48 48', `
    <path d="M11 7.5 H35 Q37.5 7.5 37.5 10 V38 Q37.5 40.5 35 40.5 H11 Z" stroke-width="1.8"/>
    <path d="M14.5 7.5 V40.5" stroke-width="1.2"/>
    <path d="M31 6 V42" stroke-width="2.4" opacity=".8"/>
    <path d="M19 15 H27 M19 19 H26" stroke-width="1" opacity=".7"/>`),
  escribir: svg('0 0 48 48', `
    <path d="M39 6 C27 10 17.5 21 12.5 37" stroke-width="1.7"/>
    <path d="M39 6 C37 19 29 28 16 31.5 C22 25 27 18 39 6 Z" stroke-width="1.3"/>
    <path d="M22 26 L27 25 M25 21.5 L31 20 M28.5 17 L34 15.5" stroke-width=".9" opacity=".7"/>
    <path d="M12.5 37 L10 42" stroke-width="1.6"/>`),
  dibujar: svg('0 0 48 48', `
    <path d="M24 6 L15 19 H20 L12.5 29 H21.5 V40 H26.5 V29 H35.5 L28 19 H33 Z" stroke-width="1.6"/>
    <path d="M18 24 L22 22 M26 22.5 L30 24.5 M20.5 15 L23 13.5" stroke-width=".9" opacity=".6"/>
    <path d="M6 41 Q20 39 42 41.5" stroke-width="1.1" opacity=".7"/>`),
  disenar: svg('0 0 48 48', `
    <path d="M10 6.5 H38 V41.5 H10 Z" stroke-width="1.8"/>
    <path d="M14 12 H34" stroke-width="1.6"/>
    <path d="M14 17 H23 M14 20.5 H23 M14 24 H22 M14 27.5 H23" stroke-width="1" opacity=".75"/>
    <path d="M26 17 H34 V28 H26 Z" stroke-width="1.2" stroke-dasharray="2 2"/>
    <path d="M14 33 H34 M14 36.5 H29" stroke-width="1" opacity=".75"/>`),
  inspiracion: svg('0 0 48 48', `
    <path d="M14 9 C9 23 12 38.5 24 38.5 C36 38.5 39 23 34 9" stroke-width="5" opacity=".9"/>
    <path d="M14 9 C9 23 12 38.5 24 38.5 C36 38.5 39 23 34 9" stroke-width="1.2" stroke="var(--paper, #ece0c4)"/>
    <path d="M12.5 15 h.5 M11.6 22 h.5 M12.8 29 h.5 M35 15 h.5 M36 22 h.5 M35 29 h.5" stroke-width="1.6" stroke="var(--paper, #ece0c4)"/>`),
  progreso: svg('0 0 48 48', `
    <path d="M3 38 L15 21 L22 30 L31 15 L45 38" stroke-width="1.8"/>
    <path d="M28 20 L31 15 L34 20" stroke-width="1" opacity=".6"/>
    <path d="M9 43 Q17 37 23 39 Q30 41 35 34" stroke-width="1.2" stroke-dasharray="1.5 3"/>
    <path d="M35 34 L35 27 L40 29 L35 31" stroke-width="1.2"/>`),
  ajustes: svg('0 0 48 48', `
    <circle cx="24" cy="27" r="14" stroke-width="1.8"/>
    <circle cx="24" cy="27" r="11" stroke-width=".8" opacity=".6"/>
    <path d="M24 13 V9 M21 7.5 H27 M24 7.5 Q21 4 24 3.5 Q27 4 24 7.5" stroke-width="1.4"/>
    <path d="M24 27 L24 19.5 M24 27 L29 30" stroke-width="1.5"/>
    <path d="M24 16.5 v1 M24 36.5 v1 M13.5 27 h1 M33.5 27 h1" stroke-width="1.3"/>`),
  arrowLeft: svg('0 0 48 24', `<path d="M44 12.5 Q26 11 6 12 M13 5 Q9 9 5.5 12 Q9 15 13.5 19" stroke-width="1.8"/>`),
  arrowRight: svg('0 0 48 24', `<path d="M4 11.5 Q22 13 42 12 M35 5 Q39 9 42.5 12 Q39 15 34.5 19" stroke-width="1.8"/>`),
  eye: svg('0 0 48 24', `<path d="M4 12 Q24 -2 44 12 Q24 26 4 12 Z" stroke-width="1.6"/><circle cx="24" cy="12" r="4.5" stroke-width="1.4"/>`),
  close: svg('0 0 24 24', `<path d="M5 5.5 Q12 12 19 18.5 M18.5 5 Q12 11.5 5.5 19" stroke-width="1.8"/>`),
  menu: svg('0 0 32 24', `<path d="M4 6 Q16 5 28 6.3 M4 12 Q16 12.8 28 11.6 M4 18 Q15 17.3 28 18.2" stroke-width="1.8"/>`),
};

// Separador manuscrito (ancho)
export const divider = svg('0 0 300 24', `
  <path d="M6 12.5 Q60 10 120 12 T148 12" stroke-width="1.2"/>
  <path d="M152 12 Q200 14 240 12 T294 11.5" stroke-width="1.2"/>
  <path d="M150 5 Q154 12 150 19 Q146 12 150 5 Z" stroke-width="1.1"/>
  <path d="M136 12 h.6 M164 12 h.6" stroke-width="2"/>`, 'divider');

// Rama con hojas para esquinas y márgenes
export const sprig = svg('0 0 120 60', `
  <path d="M6 52 Q40 40 70 30 T114 8" stroke-width="1.4"/>
  <path d="M28 44 Q24 32 33 26 Q36 37 28 44 Z M44 38 Q47 26 57 25 Q54 35 44 38 Z M60 32 Q57 20 66 15 Q69 26 60 32 Z M76 26 Q80 15 90 15 Q86 24 76 26 Z M90 19 Q88 9 96 5 Q98 14 90 19 Z" stroke-width="1"/>
  <path d="M33 26 L30 39 M57 25 L48 36 M66 15 L62 29 M90 15 L79 24" stroke-width=".6" opacity=".7"/>`, 'sprig');

// Cordillera con pinos (cabeceras de sección)
export const landscape = svg('0 0 400 140', `
  <path d="M0 112 L52 62 L78 84 L128 26 L170 74 L196 56 L250 104" stroke-width="1.5"/>
  <path d="M190 108 L238 48 L270 78 L312 34 L360 90 L400 70" stroke-width="1.3" opacity=".8"/>
  <path d="M122 34 L114 48 M134 34 L142 50 M128 26 L126 44 M308 42 L300 56 M316 42 L326 58" stroke-width=".8" opacity=".6"/>
  <path d="M40 130 L48 98 L56 130 M44 116 L52 116 M42 124 L54 124" stroke-width="1.1"/>
  <path d="M64 132 L74 88 L84 132 M68 112 L80 112 M66 122 L82 122 M70 100 L78 100" stroke-width="1.2"/>
  <path d="M330 130 L338 104 L346 130 M333 118 L343 118" stroke-width="1"/>
  <path d="M0 132 Q100 126 200 131 T400 129" stroke-width="1.1"/>
  <path d="M150 134 Q170 128 200 133 Q230 138 270 131" stroke-width=".8" stroke-dasharray="2 4" opacity=".7"/>
  <path d="M300 18 q6 -4 12 0 M318 24 q5 -3 10 0" stroke-width=".9" opacity=".7"/>`, 'landscape');

// Herradura grande para la portada
export const horseshoe = svg('0 0 120 130', `
  <path d="M30 14 C16 54 26 112 60 112 C94 112 104 54 90 14" stroke-width="15"/>
  <path d="M26 22 h1 M22 44 h1 M23 66 h1 M30 88 h1 M94 22 h1 M98 44 h1 M97 66 h1 M90 88 h1" stroke-width="3.5" stroke="var(--leather-dark, #2e2015)"/>`, 'horseshoe');
