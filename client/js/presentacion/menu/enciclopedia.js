import { prof } from '../../datos/perfil-repositorio.js';
import { DIF } from '../../dominio/mundos/dificultad.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { CATA, LAYN, WORLDS } from '../../dominio/mundos/mundos.js';
import { DAFF, QC, QN, affTxt, rollAff } from '../../dominio/objetos/calidad.js';
import { DSET, HSET, ITEM, ITEMS, ROLN } from '../../dominio/objetos/catalogo.js';
import { CHT } from '../../dominio/objetos/cofres.js';
import { SLOTMAX, SLOTP0, kindTxt } from '../../dominio/objetos/equipo.js';
import { MATS, UPC } from '../../dominio/objetos/mejora.js';
import { GEMLV, GEMS, GK, SOCK } from '../../dominio/objetos/piedras.js';
import { POT } from '../../dominio/objetos/pociones.js';
import { SETS } from '../../dominio/objetos/sets.js';
import { SVE, SVP } from '../../dominio/partida/pasivas.js';
import { $ } from '../comun/dom.js';
import { mapThumb } from '../dibujo/escenario.js';
import { chestImg } from '../dibujo/objetos.js';
import { SVEI, SVI, gemSvg, matSvg, potSvg } from '../graficos/iconos.js';
import { monImg } from '../graficos/monstruos-sprites.js';
import { itemSvg } from '../graficos/objetos-iconos.js';

const ENCT = [
  ['obj', 'Objetos'],
  ['mej', 'Cómo evolucionan'],
  ['drag', 'Set de Dragón'],
  ['hie', 'Set de Hielo'],
  ['pie', 'Piedras'],
  ['her', 'Herrero y materiales'],
  ['mon', 'Monstruos'],
  ['map', 'Mapas'],
  ['otr', 'Pociones, cofres y runas'],
  ['sv', 'Pasivas ?'],
];
let encTab = 'obj';
const MWH = {
  m: 'Solo en la Torre del Abismo. Muy rápido y explota al morir: aléjate.',
  k: 'Solo en la Torre del Abismo. Su escudo le quita la mitad del daño; al aturdirlo se rompe 4 s.',
  O: 'Torre del Abismo, piso 4. Invoca diablillos mientras siga en pie.',
  Q: 'Torre del Abismo, piso 5. Solo uno de los tres sellos es el verdadero; los falsos traen una emboscada.',
  A: 'Jefe de la Torre del Abismo. Tres fases: anillos de fuego, luego invoca diablillos y al final hace llover fuego. Al vencerlo aparece el herrero.',
  r: 'Grupos de monstruos de todos los mapas.',
  e: 'Grupos de monstruos de todos los mapas. Ataca de lejos.',
  z: 'Grupos de monstruos de todos los mapas. Muy rápido y vuela.',
  b: 'Grupos de monstruos de todos los mapas y la Catacumba.',
  h: 'Grupos de monstruos de todos los mapas y la Catacumba. Su hechizo es mágico.',
  P: 'Por todo el mapa. Rómpela a golpes: cura a todo el equipo.',
  S: 'Subjefe: cuida el paso al final de cada zona. En los mapas sin Coloso, uno más grande es el jefe final.',
  J: 'Jefe final del Trono del Coloso (Valle Ceniza). Al vencerlo en Difícil o más se abre el portal a la Catacumba.',
  w: 'Solo en la Catacumba del Dragón. Escupe fuego de lejos.',
  Y: 'Jefe del Santuario de Escarcha (Glaciar Eco). Aura que ralentiza, aliento helado, bolas de hielo desde el aire y un salto enorme que aplasta al caer.',
  i: 'Solo en Glaciar Eco. Sus proyectiles de hielo te ralentizan.',
  f: 'Solo en Glaciar Eco. Muy rápido.',
  D: 'Solo en la Catacumba del Dragón. Aliento de fuego avisado, coletazo, vuelo y lluvia de fuego.',
};
function encHtml(t) {
  const W = (x) => `<span class="wh">${x}</span>`;
  if (t === 'sv')
    return (
      `<p class="in">Los monstruos a veces sueltan un <b>?</b> (2.5 %; los subjefes siempre). Cada ? tiene dueño, como el botín. Al tocarlo eliges 1 de 3 pasivas en 5 s (teclas 1 2 3 o clic); la partida sigue y recibes 50 % menos daño mientras eliges. Llevas hasta 4 pasivas; si repites una, sube de nivel (I, II, III). Solo existen dentro de la partida: no se compran y se pierden al terminar la misión.</p><div class="achg">` +
      SVP.map(
        (P0, i) =>
          `<div class="ach" style="border-color:${P0.c}"><span style="width:34px;height:34px;display:inline-block">${SVI[i]}</span><div><b style="color:${P0.c}">${P0.n}</b><small>${P0.d}</small></div></div>`,
      ).join('') +
      `</div><h4 style="margin:14px 0 6px">Combinaciones (las dos en nivel III)</h4><div class="achg">` +
      SVE.map(
        (E0, e) =>
          `<div class="ach" style="border-color:#facc15"><span style="width:34px;height:34px;display:inline-block">${SVEI[e]}</span><div><b style="color:${E0.c}">★ ${E0.n}</b><small>${SVP[E0.a].n} + ${SVP[E0.b].n}: ${E0.d}</small></div></div>`,
      ).join('') +
      `</div>`
    );
  if (t === 'her')
    return `<p class="in">El herrero aparece en lo alto de la Torre del Abismo al vencer al Señor del Abismo (pulsa F junto a él). Mejora cualquier objeto tuyo hasta +9: cada nivel da +7 % a todas sus estadísticas (+9 = +63 %). Si falla, el objeto no se rompe pero baja un nivel, y pierdes el oro y los materiales. Antes de entrar a la torre, elige en la mochila qué materiales llevas (6 espacios de 10).</p><div class="eg">${MATS.map((m, i) => `<div class="ei" style="--ic:${m.c}">${matSvg(i, 34)}<div><b>${m.n}</b> <small style="display:inline;color:#4ade80">· Tienes ${prof.mat[i]}</small><small>Lo suelta: ${m.w}</small></div></div>`).join('')}</div><h4 class="wsh">Costo de cada mejora</h4><div class="eg">${UPC.slice(
      1,
    )
      .map(
        (c, k) =>
          `<div class="ei"><div><b>+${k + 1}</b><small>${Math.round(c[0] * 100)} % de éxito · ${c[1]} oro · ${c[2][1]} ${MATS[c[2][0]].n.toLowerCase()} · ${c[3]} fragmento${c[3] > 1 ? 's' : ''} del abismo</small></div></div>`,
      )
      .join('')}</div>`;
  if (t === 'obj')
    return `<p class="in">Todos los objetos del juego. Los equipas en el Arsenal y se activan cuando llegas a su nivel dentro de la misión.</p><div class="eg">${[
      ...ITEMS,
    ]
      .sort((a, b) => (a.set ? 1 : 0) - (b.set ? 1 : 0) || a.lv - b.lv)
      .map(
        (it) =>
          `<div class="ei" style="--ic:${it.col}">${itemSvg(it, 34)}<div><b>${it.n}</b>${prof.items[it.id] ? ' <small style="display:inline;color:#4ade80">· Lo tienes</small>' : ''}<small>Nivel ${it.lv} · ${kindTxt(it.id)} · ${it.d}${it.rol ? ' · solo ' + ROLN[it.rol] : ''}${DAFF[it.id] ? '<br><span style="color:' + SETS[it.set].c + '">Calidad ' + SETS[it.set].q + ': ' + rollAff(ITEMS.indexOf(it), 0, 0).x.map(affTxt).join(' · ') + '</span>' : ''}</small><small>${W(it.set === 'hielo' ? 'Dónde: Rey Troll de Escarcha en Glaciar Eco (10 % desde Difícil) o Forja de pieles (10 pieles).' : it.set ? 'Dónde: Dragón de la Catacumba (10 %) o Forja de escamas (10 escamas).' : 'Dónde: Tienda del Arsenal (' + it.p + ' oro) o lo sueltan monstruos y jefes.')}</small>${SOCK[it.id] ? '<small>Tiene hueco para una piedra de dragón.</small>' : ''}</div></div>`,
      )
      .join('')}</div>`;
  if (t === 'mej')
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
<h4>Cómo mejorar</h4><ul class="steps"><li>Juega en una dificultad más alta: los objetos caen con mejor calidad.</li><li>Si te cae un objeto que ya tienes pero de mejor calidad, reemplaza al tuyo solo.</li><li>Si te cae repetido y no es mejor, recibes el 30 % de su precio en oro.</li><li>Compra más espacios de objetos en el Arsenal (el primero cuesta ${SLOTP0} oro y cada uno siguiente sale más caro, hasta ${SLOTMAX}).</li><li>Pon piedras de dragón en armas, escudos y armaduras (funcionan en nivel ${GEMLV}).</li><li>Completa el set de Dragón para sus bonos.</li><li>Gasta puntos de habilidad al subir de nivel (Mayús + Q, W, E o R).</li></ul>`;
  if (t === 'hie')
    return `<p class="in">Set especial del mundo Glaciar Eco.</p><h4>Cómo llegar</h4><ul class="steps"><li>Gana el ${W('Trono del Coloso')} (Valle Ceniza) para abrir el mundo ${W('Glaciar Eco')}.</li><li>Elige el mapa ${W('Santuario de Escarcha')}: tiene ríos helados que quitan vida y ralentizan. Ahí el destello se recarga en 8 s para cruzarlos.</li><li>Si caes, tu círculo para revivir aparece fuera del río.</li><li>Derrota al ${W('Rey Troll de Escarcha')}: ralentiza, lanza bolas de hielo desde el aire y da saltos enormes que aplastan al caer.</li></ul><h4>Recompensas del Rey Troll</h4><ul class="steps"><li>Pieles de hielo para cada jugador: 1 en Normal, 2 en Difícil, 3 en Experto, 4 en Diabólico.</li><li>Desde Difícil, 10 % de soltar una pieza del set para cada jugador.</li><li>Con 10 pieles eliges la pieza en la Forja de pieles (Tienda del Arsenal). Tienes ${prof.pie || 0}.</li></ul><h4>Bonos del set</h4><div class="eg">${SETS.hielo.b.map(([n, d]) => `<div class="ei" style="--ic:#7dd3fc"><div><b>${n} piezas</b><small>${d}</small></div></div>`).join('')}</div><h4>Piezas (calidad Hielo)</h4><div class="eg">${HSET.map(
      (id) => {
        const it = ITEM[id];
        return `<div class="ei" style="--ic:#7dd3fc">${itemSvg(it, 34)}<div><b>${it.n}</b><small>Nivel ${it.lv} · ${kindTxt(it.id)} · ${it.d}${it.rol ? ' · solo ' + ROLN[it.rol] : ''}</small></div></div>`;
      },
    ).join('')}</div>`;
  if (t === 'drag')
    return `<p class="in">Set especial que solo sale de la Catacumba del Dragón.</p><h4>Cómo llegar</h4><ul class="steps"><li>Juega el ${W('Trono del Coloso')} (último mapa de Valle Ceniza) en Difícil, Experto o Diabólico.</li><li>Vence al Coloso del vacío: aparece un portal rojo.</li><li>Todo el equipo vivo se para junto al portal para entrar.</li><li>Dentro, explora y derrota al ${W('Dragón de la Catacumba')}.</li></ul><h4>Recompensas del Dragón</h4><ul class="steps"><li>Escamas para cada jugador: 2 en Difícil, 3 en Experto, 4 en Diabólico.</li><li>10 % de soltar una pieza del set para cada jugador.</li><li>Una piedra de dragón: 35 % en Difícil, 50 % en Experto, 75 % en Diabólico.</li><li>Con 10 escamas eliges la pieza que te falta en la Forja de escamas (Tienda del Arsenal). Tienes ${prof.esc || 0}.</li></ul>
<h4>Bonos del set (cada héroe usa 10 piezas, una de cada tipo: casco, armadura, botas, capa, cinturón, guantes, anillo, amuleto, arma y mano secundaria)</h4><div class="eg">${SETS.dragon.b.map(([n, d]) => `<div class="ei" style="--ic:#ef4444"><div><b>${n} piezas</b><small>${d}</small></div></div>`).join('')}</div><h4>Piezas</h4><div class="eg">${DSET.map(
      (id) => {
        const it = ITEM[id];
        return `<div class="ei" style="--ic:#ef4444">${itemSvg(it, 34)}<div><b>${it.n}</b><small>Nivel ${it.lv} · ${kindTxt(it.id)} · ${it.d}${it.rol ? ' · solo ' + ROLN[it.rol] : ''}</small></div></div>`;
      },
    ).join('')}</div>`;
  if (t === 'pie')
    return `<p class="in">Las piedras se ponen en el hueco de un objeto y lo mejoran. Solo funcionan cuando llegas a ${W('nivel ' + GEMLV)} en la misión.</p><div class="eg">${GK.map((k) => `<div class="ei" style="--ic:${GEMS[k].c}">${gemSvg(k, 34)}<div><b style="color:${GEMS[k].c}">${GEMS[k].n}</b> <small style="display:inline">· tienes ${prof.gm[k] || 0}</small><small>${GEMS[k].d[0].toUpperCase() + GEMS[k].d.slice(1)}.</small></div></div>`).join('')}</div>
<h4>Dónde se consiguen</h4><p>Las suelta el Dragón de la Catacumba: 35 % en Difícil, 50 % en Experto y 75 % en Diabólico, para cada jugador.</p><h4>Cómo se ponen</h4><ul class="steps"><li>En el Arsenal, busca un objeto con "Hueco para piedra".</li><li>Haz clic en la piedra que quieres poner. Una piedra por objeto.</li><li>Con "Quitar" la sacas y vuelve a tus piedras guardadas.</li><li>Dos piedras iguales en objetos distintos se suman.</li></ul><h4>Objetos con hueco</h4><p>${Object.keys(
      SOCK,
    )
      .map((id) => ITEM[id].n + ' (' + SOCK[id] + ')')
      .join(', ')}.</p>`;
  if (t === 'mon')
    return `<p class="in">Todos los monstruos y dónde aparecen.</p><div class="eg">${Object.entries(MON)
      .map(
        ([k, m]) =>
          `<div class="ei" style="--ic:${m.col}">${monImg(k) ? `<img src="${monImg(k)}" width="44" height="44" style="object-fit:contain">` : ''}<div><b>${m.n}</b>${m.boss ? ' <small style="display:inline;color:#ff3b5c">· Jefe</small>' : ''}<small>Vida ${m.hp}${m.dmg ? ` · Daño ${m.dmg} ${m.ty === 'm' ? 'mágico' : 'físico'}` : ' · No ataca'}${m.boss ? ' · 20 % crítico, parte de su daño es verdadero' : ''}</small><small>${W(MWH[k] || '')}</small></div></div>`,
      )
      .join('')}</div><p class="in" style="margin-top:10px">La vida y el daño suben con la dificultad y la zona.</p>`;
  if (t === 'map')
    return `<p class="in">Mundos y mapas. Ganar un mapa abre el siguiente.</p>${WORLDS.map((w) => `<h4 style="color:${w.col}">${w.n}${w.soon ? ' · próximamente' : ''}</h4>${w.maps ? `<p class="in">${w.d}</p><div class="eg">${w.maps.map((m) => `<div class="ei" style="--ic:${w.col}"><img class="mth" src="${mapThumb(m.lay, m.boss ? 1 : 0)}" alt=""><div><b>${m.n}</b><small>${LAYN[m.lay] || m.lay} · ${m.z} zonas · ${m.boss ? 'Jefe: Coloso del vacío' : 'Jefe: Acechador gigante'}</small>${m.boss ? `<small>${W('Desde Difícil abre el portal a la Catacumba del Dragón.')}</small>` : ''}</div></div>`).join('')}<div class="ei" style="--ic:#ef4444"><img class="mth" src="${mapThumb('valle', 0, 1)}" alt=""><div><b>${CATA.n}</b><small>Mapa secreto · 2 zonas · Jefe: Dragón de la Catacumba</small><small>${W('Entrada: portal tras vencer al Coloso en Difícil o más.')}</small></div></div></div>` : ''}`).join('')}`;
  return `<h4>Pociones (tienda en partida, tecla T)</h4><div class="eg">${POT.map((p, i) => `<div class="ei" style="--ic:${p.col}">${typeof potSvg === 'function' ? potSvg(i) : ''}<div><b>${p.n}</b><small>Desde nivel ${p.lv} · ${p.p} oro de la misión · ${p.d}</small></div></div>`).join('')}</div><p class="in">Máximo 3 de cada una. Se usan con las teclas 1, 2 y 3.</p>
<h4>Cofres</h4><div style="display:flex;gap:14px;margin:4px 0 8px">${[0, 1, 2].map((tr) => `<div style="text-align:center;font-size:12px"><img src="${chestImg(tr, 0).toDataURL()}" width="72" height="64" style="image-rendering:pixelated"><br>${CHT[tr].n}</div>`).join('')}</div><p>Hay cofres de bronce, plata y oro por el mapa. Al acercarte salen guardianes: derrótalos y quédate junto al cofre para abrirlo. Dan oro, objetos, curación, escudo y pasivas que duran toda la misión.</p><h4>Botín</h4><p>Cada objeto que cae tiene dueño (el que menos lleva). Solo él lo recoge. Si no lo recoge, se va a su Inventario (tecla I) y al terminar la misión pasa a su Arsenal.</p><h4>Runas</h4><p>En la sección Runas del menú eliges una rama (Filo, Bastión, Arcano o Viento), una runa por fila y 2 bonos pequeños. Valen en todas las misiones.</p><h4>Plantas curativas</h4><p>Rómpelas a golpes para curar a todo el equipo. Vuelven a crecer.</p>`;
}
export function openEnc(t) {
  $('enc').querySelector('.ench b').textContent = 'Enciclopedia';
  encTab = t || encTab;
  $('encTabs').innerHTML = ENCT.map(
    ([k, n]) => `<button type="button" data-et="${k}" class="${k === encTab ? 'on' : ''}">${n}</button>`,
  ).join('');
  $('encC').innerHTML = encHtml(encTab);
  $('encC').scrollTop = 0;
  $('enc').style.display = 'flex';
}
