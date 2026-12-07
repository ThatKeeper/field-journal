// Dibuja la imagen de referencia de un ejercicio hasta el paso indicado.
// Los pasos anteriores se atenúan para que se vea qué se añade en cada uno.
export function referenceSvg(drawing, upTo = drawing.svg.length - 1, { highlight = true } = {}) {
  const parts = drawing.svg
    .slice(0, upTo + 1)
    .map((s, i) => `<g class="ref-step ${highlight && i === upTo && upTo > 0 ? 'is-new' : ''} ${highlight && i < upTo ? 'is-old' : ''}">${s}</g>`)
    .join('');
  return `<svg class="ref" viewBox="0 0 200 160" role="img"><g filter="url(#pencil)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${parts}</g></svg>`;
}
