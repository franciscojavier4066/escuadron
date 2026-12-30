import {
  ASTUCIA,
  HAMBRE,
  HUEVO_REPETIDO,
  MASCOTAS,
  NIVEL_MASCOTA,
  PROB_HUEVO,
  lugarDelHuevo,
  textoBonoMascota,
} from '../../../dominio/mascotas/catalogo.js';
import { ALIMENTO } from '../../../dominio/mundos/alimento.js';
import { DIF } from '../../../dominio/mundos/dificultad.js';
import { mascotaImg } from '../../graficos/mascotas-sprites.js';

const porDificultad = (prob) =>
  DIF.map((D, df) => [D.n, prob[df]])
    .filter(([, v]) => v)
    .map(([n, v]) => `${n} ${Math.round(v * 100)} %`)
    .join(', ');
const tarjeta = (M, tiene) =>
  `<div class="ei${tiene ? '' : ' oculta'}" style="--ic:${tiene ? M.col : '#334155'}"><img src="${mascotaImg(M.mundo).toDataURL()}" width="48" height="48" alt=""><div><b>${M.n}</b><small>${M.d}</small><small class="wh">Huevo: jefe de ${lugarDelHuevo(M)}</small><small>Bono: ${textoBonoMascota(M, 1)} en nivel 1; ${textoBonoMascota(M, NIVEL_MASCOTA)} en nivel ${NIVEL_MASCOTA}</small></div></div>`;

export const mascotas = ({ mascotas: m }) =>
  `<p class="in">Tienes ${Object.keys(m.tiene).length} de ${MASCOTAS.length}. La que llevas te sigue en la misión, te da su bono y ataca sola al enemigo más cercano. En Enfrentamiento no va ninguna. Se manejan en la sección Héroe.</p><div class="eg">${MASCOTAS.map((M) => tarjeta(M, m.tiene[M.mundo])).join('')}</div>
<h4>Huevos</h4><p class="in">Los suelta el jefe final de cada mundo, con suerte de cada jugador: ${porDificultad(PROB_HUEVO)}. Si ya tenías ese huevo, recibes ${HUEVO_REPETIDO} de alimento.</p>
<h4>Alimento</h4><p class="in">Hay hasta ${ALIMENTO.porMapa} en cada mapa: tócalo y todo el equipo recibe uno. También se compra por ${HAMBRE.precio} de oro. Cada misión le quita ${HAMBRE.gasta} % a la mascota que llevas y cada alimento le devuelve ${HAMBRE.racion} %. En 0 % se queda en casa hasta que coma.</p>
<h4>Gemas de astucia</h4><p class="in">Sirven para subirla hasta el nivel ${NIVEL_MASCOTA}, junto con oro. Solo las suelta el jefe de cada mapa: ${porDificultad(ASTUCIA.prob)}, más ${Math.round(ASTUCIA.porObjetoMenos * 100)} % por cada objeto que lleves de menos (se usan hasta ${DIF[1].sl} en Difícil y ${DIF[2].sl} en Experto y Diabólico). Cuenta lo más que hayas llevado puesto en la misión.</p>`;
