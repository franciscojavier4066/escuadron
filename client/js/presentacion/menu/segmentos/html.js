// Botones para ver un solo tipo de objeto. Quien los pinta atiende data-seg="…".
export const segmentosHtml = (segmentos) =>
  `<div class="segs" role="group" aria-label="Tipo de objeto">${segmentos.map((s) => `<button type="button" data-seg="${s.id}" aria-pressed="${s.abierto}" class="${s.cuantos ? '' : 'cero'}">${s.n} <small>${s.cuantos}</small></button>`).join('')}</div>`;
