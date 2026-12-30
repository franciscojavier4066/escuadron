import { iconoHabilidad } from '../../graficos/habilidades/index.js';

// Una habilidad con su icono. La usan el selector de héroe y la Enciclopedia.
export const fichaHtml = (a) =>
  `<div class="${a.definitiva ? 'ult' : ''}"><i class="hic">${iconoHabilidad(a.heroe, a.k)}<kbd>${a.tecla}</kbd></i><span><b>${a.titulo}</b><small>${a.nota}</small>${a.texto}${a.dano ? `<small class="td">${a.dano}</small>` : ''}</span></div>`;
