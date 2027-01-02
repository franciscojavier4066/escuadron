import { DIF } from '../../../dominio/mundos/dificultad.js';
import { GUARIDAS } from '../../../dominio/mundos/guaridas.js';
import { WORLDS } from '../../../dominio/mundos/mundos.js';
import { DAFF, QC, QN, affTxt, rollAff } from '../../../dominio/objetos/calidad.js';
import { ITEM, ITEMS, ROLN } from '../../../dominio/objetos/catalogo.js';
import { SLOTMAX, SLOTP0, kindTxt } from '../../../dominio/objetos/equipo.js';
import { dondeCae } from '../../../dominio/objetos/mundos-objetos.js';
import { armaDePareja } from '../../../dominio/objetos/parejas/parejas.js';
import { PESO, PESO_SET } from '../../../dominio/objetos/peso.js';
import {
  EXITO_AL_COLOCAR,
  EXITO_AL_QUITAR,
  GEMLV,
  GEMS,
  GK,
  NIVEL_MAX_PIEDRA,
  SOCK,
  piedra,
} from '../../../dominio/objetos/piedras.js';
import { PARTE_REPETIDO, PRECIO_HUECO, PRECIO_LIMPIAR, PRECIO_QUITAR_PIEDRA } from '../../../dominio/objetos/precios.js';
import { porSegmento } from '../../../dominio/objetos/segmentos.js';
import { SETS } from '../../../dominio/objetos/sets.js';
import { REGENERA, REGENERA_SET } from '../../../dominio/objetos/regeneracion.js';
import { TENACIDAD, TENACIDAD_SET } from '../../../dominio/objetos/tenacidad.js';
import { COSTO_FORJA } from '../../../dominio/perfil/arsenal.js';
import { gemSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { SUERTE_PIEDRA, jefesConPiedra } from '../suerte-piedra.js';
import { dorado as W } from './dorado.js';

const mundoAbierto = (id) => WORLDS.some((w) => w.id === id && !w.soon);

const donde = (it) => {
  if (it.set === 'hielo')
    return `Rey Troll de Escarcha en Glaciar Eco (10 % desde Difícil), Leviatán de Escarcha tras su portal (${Math.round(GUARIDAS.glaciar.tesoro.hielo * 100)} %) o Forja de pieles (10 pieles y desde ${COSTO_FORJA.oro} oro)`;
  if (it.set) return `Dragón de la Catacumba (10 %) o Forja de escamas (10 escamas y desde ${COSTO_FORJA.oro} oro)`;
  return it.mundo ? dondeCae(it, mundoAbierto(it.mundo)) : `Tienda (${it.p} oro) o lo sueltan monstruos y jefes`;
};
function objetoHtml(it, loTiene) {
  const S = SETS[it.set],
    arma = ITEM[armaDePareja(it.id)],
    calidad = DAFF[it.id]
      ? `<br><span style="color:${S.c}">Calidad ${S.q}: ${rollAff(ITEMS.indexOf(it), 0, 0).x.map(affTxt).join(' · ')}</span>`
      : '';
  return `<div class="ei" style="--ic:${it.col}">${itemSvg(it, 34)}<div><b>${it.n}</b>${loTiene ? ' <small style="display:inline;color:#4ade80">· Lo tienes</small>' : ''}<small>Nivel ${it.lv} · ${kindTxt(it.id)} · ${it.d}${it.rol ? ' · solo ' + ROLN[it.rol] : ''}${arma ? ` · Va con ${arma.n}` : ''}${calidad}</small><small>${W(`Dónde: ${donde(it)}.`)}</small>${SOCK[it.id] ? '<small>Tiene hueco para una piedra de dragón.</small>' : it.set ? '<small>Se le puede abrir un hueco para una piedra de dragón.</small>' : ''}</div></div>`;
}
// Todos los objetos, separados por tipo para encontrarlos y comparar cuántos hay.
export const objetos = (s) => {
  const lista = [...ITEMS].sort((a, b) => (a.set ? 1 : 0) - (b.set ? 1 : 0) || a.lv - b.lv);
  return `<p class="in">Los ${ITEMS.length} objetos del juego. Los equipas en la sección Equipo y se activan cuando llegas a su nivel dentro de la misión. Cada arma de la Tienda tiene su pareja en cada tipo de equipo. Hay más armas que cascos porque los sets de Dragón y de Hielo traen una para cada clase de héroe.</p>${porSegmento(
    lista,
    (it) => it.id,
  )
    .map(
      (g) =>
        `<h4>${g.n} (${g.objetos.length})</h4><div class="eg">${g.objetos.map((it) => objetoHtml(it, s.tiene(it.id))).join('')}</div>`,
    )
    .join('')}`;
};

export const calidades = () => {
  return `<p class="in">Tus objetos evolucionan de calidad: Normal → Mejorado → Épico → Diabólico → Dragón o Hielo. Así suben:</p><h4>Calidades</h4><div class="eg">${QN.map(
    (n, i) =>
      `<div class="ei" style="--ic:${QC[i]}"><div><b style="color:${QC[i]}">${n || 'Normal'}</b><small>${['Solo las estadísticas del objeto.', '2 estadísticas extra al azar.', '3 o 4 estadísticas extra.', '4 estadísticas extra y una pasiva especial (quemar, escarcha, aura de regeneración, escudo automático o estandarte).'][i]}</small><small>${W(
        'Cae en: ' +
          DIF.filter((d) => d.q[i] > 0)
            .map((d) => d.n)
            .join(', '),
      )}</small></div></div>`,
  ).join(
    '',
  )}<div class="ei" style="--ic:#ff7a1a"><div><b style="color:#ff7a1a">Dragón (la mejor)</b><small>Solo las piezas del set de Dragón. El doble de estadísticas base, 4 extras siempre al máximo y los bonos del set.</small><small>${W('Sale del Dragón de la Catacumba o de la Forja de escamas.')}</small></div></div><div class="ei" style="--ic:#7dd3fc"><div><b style="color:#7dd3fc">Hielo (igual de alta)</b><small>Solo las piezas del set de Hielo. Mismo nivel que Dragón, con más defensa y velocidad de habilidades.</small><small>${W('Sale del Rey Troll de Escarcha o de la Forja de pieles.')}</small></div></div></div>
<h4>Peso</h4><p>Cada casco, armadura y escudo quita velocidad de movimiento, y pesa más cuanto mejor es: ${PESO.map((v, i) => `${QN[i] || 'Normal'} −${Math.round(-v * 100)} %`).join(', ')}, Dragón y Hielo −${Math.round(-PESO_SET * 100)} %. Las botas dan velocidad y ayudan a compensarlo.</p>
<h4>Tenacidad</h4><p>Las capas dan tenacidad: la lentitud y el congelado te duran menos. Sube con la calidad de la capa: ${TENACIDAD.map((v, i) => `${QN[i] || 'Normal'} +${Math.round(v * 100)} %`).join(', ')}, Dragón y Hielo +${Math.round(TENACIDAD_SET * 100)} %. El Manto del Eco Nulo da 8 % más que las otras. No baja el daño del hielo, y los ríos helados te frenan mientras estés dentro.</p>
<h4>Energía por segundo</h4><p>Todos los héroes que usan energía la recuperan solos, y más en cada nivel. Algunos anillos y amuletos suman cada segundo una parte de tu energía máxima: los normales +${Math.round(REGENERA * 100)} %, los de Dragón y Hielo +${Math.round(REGENERA_SET * 100)} %. El herrero no la aumenta.</p>
<h4>Cómo mejorar</h4><ul class="steps"><li>Juega en una dificultad más alta: los objetos caen con mejor calidad.</li><li>Si te cae un objeto que ya tienes pero de mejor calidad, reemplaza al tuyo solo.</li><li>Si te cae repetido y no es mejor, recibes el ${Math.round(PARTE_REPETIDO * 100)} % de su precio en oro.</li><li>Compra más espacios de objetos en la sección Equipo (el primero cuesta ${SLOTP0} oro y cada uno siguiente sale más caro, hasta ${SLOTMAX}).</li><li>Pon piedras de dragón en armas, escudos, armaduras y piezas de set (funcionan en nivel ${GEMLV}).</li><li>Completa el set de Dragón para sus bonos.</li><li>Gasta tu punto al subir de nivel: pulsa la habilidad que tenga el botón naranja encima.</li></ul>`;
};

export const piedras = (s) => {
  return `<p class="in">Las piedras se ponen en el hueco de un objeto y lo mejoran. Solo funcionan cuando llegas a ${W('nivel ' + GEMLV)} en la misión.</p><div class="eg">${GK.map((k) => `<div class="ei" style="--ic:${GEMS[k].c}">${gemSvg(k, 34)}<div><b style="color:${GEMS[k].c}">${GEMS[k].n}</b> <small style="display:inline">· tienes ${s.piedras[k]}</small><small>${piedra(k).d[0].toUpperCase() + piedra(k).d.slice(1)}.</small></div></div>`).join('')}</div>
<h4>Dónde se consiguen</h4><p>Las sueltan ${jefesConPiedra(W)}. Cada jugador puede recibir una al vencerlos: ${SUERTE_PIEDRA}. En Normal no salen.</p><h4>Cómo se ponen</h4><ul class="steps"><li>En la ${W('Forja')}, toca la piedra y luego el objeto. También puedes hacerlo en Equipo, en «Hueco para piedra». Una piedra por objeto.</li><li>Las piezas de Dragón y de Hielo que no traen hueco lo reciben con oro, en esos mismos lugares: ${PRECIO_HUECO.oro} el primero de cada set y ${Math.round(PRECIO_HUECO.sube * 100)} % más cada siguiente. Siempre sale bien y es para siempre.</li><li>La primera sale bien el ${EXITO_AL_COLOCAR.primera} % de las veces. Cada otro tipo de pieza que ya tenga piedra, la lleves puesta o no, baja ${EXITO_AL_COLOCAR.baja} %: la décima queda en ${EXITO_AL_COLOCAR.primera - 9 * EXITO_AL_COLOCAR.baja} %.</li><li>Puedes llevar hasta 10 piedras, una por tipo de pieza, con un set completo; con objetos que no son de set, hasta 6.</li><li>Si falla, la piedra se pierde y el hueco queda sucio: el objeto conserva sus estadísticas, pero no acepta otra piedra hasta que lo limpies por ${PRECIO_LIMPIAR} de oro.</li><li>Sacar una piedra cuesta ${PRECIO_QUITAR_PIEDRA} de oro y es muy arriesgado: el ${100 - EXITO_AL_QUITAR} % de las veces se rompe y la pierdes. Si sale entera, conserva su nivel. El hueco queda libre en los dos casos.</li><li>Antes de colocarlas, el herrero de la Torre del Abismo las sube hasta +${NIVEL_MAX_PIEDRA}, con el mismo oro, materiales y suerte que los objetos. Cada nivel suma 1 % a su efecto (0.1 % la de energía); si falla, baja uno. Una piedra ya puesta no sube de nivel: súbela primero y colócala después.</li><li>Dos piedras iguales en objetos distintos se suman.</li><li>La ${GEMS.en.n} no le sirve a Kael, porque no usa energía.</li></ul><h4>Objetos que ya traen hueco</h4><p>${Object.keys(
    SOCK,
  )
    .map((id) => ITEM[id].n + ' (' + SOCK[id] + ')')
    .join(', ')}.</p>`;
};
