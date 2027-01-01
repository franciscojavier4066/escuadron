import { MATERIALES } from '../../../dominio/mundos/materiales.js';
import { DSET, HSET, ITEM, ROLN } from '../../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../../dominio/objetos/equipo.js';
import { SETS } from '../../../dominio/objetos/sets.js';
import { COSTO_FORJA } from '../../../dominio/perfil/arsenal.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { SUERTE_PIEDRA } from '../suerte-piedra.js';
import { dorado as W } from './dorado.js';

export const setDragon = (s) => {
  return `<p class="in">Set especial que solo sale de la Catacumba del Dragón.</p><h4>Cómo llegar</h4><ul class="steps"><li>Juega el ${W('Trono del Coloso')} (último mapa de Valle Ceniza) en Difícil, Experto o Diabólico.</li><li>Vence al Coloso del vacío: aparece un portal rojo.</li><li>Todo el equipo vivo se para junto al portal para entrar.</li><li>Dentro, explora y derrota al ${W('Dragón de la Catacumba')}.</li></ul><h4>Recompensas del Dragón</h4><ul class="steps"><li>Escamas para cada jugador: 2 en Difícil, 3 en Experto, 4 en Diabólico.</li><li>10 % de soltar una pieza del set para cada jugador.</li><li>Una piedra de dragón para cada jugador: ${SUERTE_PIEDRA}.</li><li>Con 10 escamas y ${COSTO_FORJA.oro} de oro (30 % más por cada pieza del set que ya forjaste) eliges la pieza que te falta en la Forja de escamas (sección Forja). Tienes ${s.escamas}.</li></ul>
<h4>Bonos del set (cada héroe usa 10 piezas, una de cada tipo: casco, armadura, botas, capa, cinturón, guantes, anillo, amuleto, arma y mano secundaria)</h4><div class="eg">${SETS.dragon.b.map(([n, d]) => `<div class="ei" style="--ic:#ef4444"><div><b>${n} piezas</b><small>${d}</small></div></div>`).join('')}</div><h4>Piezas</h4><div class="eg">${DSET.map(
    (id) => {
      const it = ITEM[id];
      return `<div class="ei" data-repetida style="--ic:#ef4444">${itemSvg(it, 34)}<div><b>${it.n}</b><small>Nivel ${it.lv} · ${kindTxt(it.id)} · ${it.d}${it.rol ? ' · solo ' + ROLN[it.rol] : ''}</small></div></div>`;
    },
  ).join('')}</div>`;
};

export const setHielo = (s) => {
  return `<p class="in">Set especial del mundo Glaciar Eco.</p><h4>Cómo llegar</h4><ul class="steps"><li>Gana el ${W('Trono del Coloso')} (Valle Ceniza) para abrir el mundo ${W('Glaciar Eco')}.</li><li>Gana sus cuatro primeros mapas para abrir el ${W('Santuario de Escarcha')}: tiene ríos helados que quitan vida y ralentizan. Ahí el destello se recarga en 8 s para cruzarlos.</li><li>Si caes, tu círculo para revivir aparece fuera del río.</li><li>Derrota al ${W('Rey Troll de Escarcha')}: ralentiza, lanza bolas de hielo desde el aire y da saltos enormes que aplastan al caer.</li></ul><h4>Recompensas del Rey Troll</h4><ul class="steps"><li>Pieles de hielo para cada jugador: 1 en Normal, 2 en Difícil, 3 en Experto, 4 en Diabólico.</li><li>Desde Difícil, 10 % de soltar una pieza del set para cada jugador.</li><li>Una piedra de dragón para cada jugador: ${SUERTE_PIEDRA}.</li><li>Con 10 pieles y ${COSTO_FORJA.oro} de oro (30 % más por cada pieza del set que ya forjaste) eliges la pieza en la sección Forja. Tienes ${s.pieles}.</li><li>Los otros mapas de Glaciar Eco dan, desde Difícil, materiales que en la Forja se funden en pieles: ${MATERIALES.map((M) => `${M.cuesta} ${M.varios} = 1 piel`).join(' y ')}.</li></ul><h4>Bonos del set</h4><div class="eg">${SETS.hielo.b.map(([n, d]) => `<div class="ei" style="--ic:#7dd3fc"><div><b>${n} piezas</b><small>${d}</small></div></div>`).join('')}</div><h4>Piezas (calidad Hielo)</h4><div class="eg">${HSET.map(
    (id) => {
      const it = ITEM[id];
      return `<div class="ei" data-repetida style="--ic:#7dd3fc">${itemSvg(it, 34)}<div><b>${it.n}</b><small>Nivel ${it.lv} · ${kindTxt(it.id)} · ${it.d}${it.rol ? ' · solo ' + ROLN[it.rol] : ''}</small></div></div>`;
    },
  ).join('')}</div>`;
};
