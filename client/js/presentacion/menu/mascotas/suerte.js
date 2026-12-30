import { ASTUCIA } from '../../../dominio/mascotas/catalogo.js';
import { gemaImg } from '../../graficos/mascotas-sprites.js';

const porciento = (v) => Math.round(v * 100) + ' %';

// Recuadro que explica que con menos objetos hay más suerte. Lo usan la sección Héroe y la Enciclopedia.
// filas: tablaAstucia(...)   objetos: los que lleva puestos el jugador, o null para no mostrar su columna
export function suerteHtml(filas, objetos = null) {
  const suya = objetos !== null,
    fila = (f) =>
      `<tr><th scope="row">${f.n}</th><td>${porciento(f.llena)}</td>${suya ? `<td class="tu">${porciento(f.tuya)}</td>` : ''}<td>${porciento(f.vacia)}</td></tr>`;
  return `<div class="mas"><p><img src="${gemaImg().toDataURL()}" width="30" height="30" alt=""><b>Menos objetos puestos, más suerte de gemas de astucia</b></p>
<p>Las suelta el jefe de cada mapa, desde Difícil. Cada objeto que lleves de menos suma ${porciento(ASTUCIA.porObjetoMenos)}. Cuenta lo más que hayas llevado puesto en la misión.</p>
<table><thead><tr><th scope="col">Dificultad</th><th scope="col">Con todo puesto</th>${suya ? `<th scope="col" class="tu">Ahora llevas ${objetos}</th>` : ''}<th scope="col">Sin objetos</th></tr></thead><tbody>${filas.map(fila).join('')}</tbody></table></div>`;
}
