import { PLANTA_ENERGIA, PLANTA_VIDA } from '../../../dominio/mundos/plantas.js';
import { CHT } from '../../../dominio/objetos/cofres.js';
import { MATS, UPC } from '../../../dominio/objetos/mejora.js';
import { PRECIO_MATERIAL, SUERTE_POR_COMPRAR } from '../../../dominio/objetos/precios.js';
import { POT } from '../../../dominio/objetos/pociones.js';
import {
  LLEVAR_GRATIS,
  LLEVAR_MAXIMO,
  PROB_PASIVA,
  PROB_PASIVA_SUBJEFE,
  SVP,
} from '../../../dominio/partida/pasivas-catalogo.js';
import { SEGUNDOS_ELECCION } from '../../../dominio/partida/eleccion.js';
import { chestImg } from '../../dibujo/objetos.js';
import { plantaImg } from '../../graficos/plantas-sprites.js';
import { SVI, matSvg, potSvg } from '../../graficos/iconos.js';
import { evolucionesHtml, filasHtml } from '../../hud/combinaciones/filas.js';

export const herrero = (s) => {
  return `<p class="in">El herrero aparece en lo alto de la Torre del Abismo al vencer al Señor del Abismo (pulsa F junto a él). Arrastra un objeto a la casilla de su yunque: verás cuánto sube cada estadística, cuánto cuesta y qué probabilidad de éxito tiene. Mejora cualquier objeto tuyo hasta +9: cada nivel da +7 % a todas sus estadísticas (+9 = +63 %). También mejora tus piedras de dragón, guardadas, pero no las que ya están puestas en un objeto; la velocidad que quita no aumenta. Si falla, el objeto no se rompe pero baja un nivel, y pierdes el oro y los materiales. Paga con todo tu oro: el guardado y el que ganaste en esa misión. Antes de entrar a la torre, elige en la mochila qué materiales llevas (6 espacios de 10). Si al llegar te falta alguno, el herrero te lo vende: sale caro y esa mejora tiene ${SUERTE_POR_COMPRAR * 100} puntos menos de éxito (de 90 % baja a 80 %), sin importar cuántos le compres.</p><div class="eg">${MATS.map((m, i) => `<div class="ei" style="--ic:${m.c}">${matSvg(i, 34)}<div><b>${m.n}</b> <small style="display:inline;color:#4ade80">· Tienes ${s.materiales[i]}</small><small>Lo suelta: ${m.w}</small><small>El herrero lo vende a ${PRECIO_MATERIAL[i]} de oro</small></div></div>`).join('')}</div><h4 class="wsh">Costo de cada mejora</h4><div class="eg">${UPC.slice(
    1,
  )
    .map(
      (c, k) =>
        `<div class="ei"><div><b>+${k + 1}</b><small>${Math.round(c[0] * 100)} % de éxito · ${c[1]} oro · ${c[2][1]} ${MATS[c[2][0]].n.toLowerCase()} · ${c[3]} fragmento${c[3] > 1 ? 's' : ''} del abismo</small></div></div>`,
    )
    .join('')}</div>`;
};

export const pasivas = (s) => {
  return (
    `<p class="in">Los monstruos a veces sueltan un <b>?</b> (${+(PROB_PASIVA * 100).toFixed(1)} %; los subjefes, ${PROB_PASIVA_SUBJEFE * 100} %). Cada ? tiene dueño, como el botín. Al tocarlo eliges 1 de 3 pasivas (teclas 1 2 3 o clic). Si juegas solo, el juego se pausa hasta que elijas. Con amigos sigue: tienes ${SEGUNDOS_ELECCION} s sin recibir daño y, si se acaban, te quedas con la primera (nunca con una de riesgo alto si hay otra). Llevas hasta 4 pasivas; si repites una, sube de nivel (I, II, III). Las que recoges se pierden al terminar la misión. En la sección Pasivas del menú las compras con oro para siempre, las subes hasta el nivel V y eliges ${LLEVAR_GRATIS} para empezar cada misión con ellas (hasta ${LLEVAR_MAXIMO} si compras espacios; cada una de más que lleves suma un lugar en la partida).</p><div class="achg">` +
    SVP.map(
      (P0, i) =>
        `<div class="ach" style="border-color:${P0.c}"><span style="width:34px;height:34px;flex:none">${SVI[i]}</span><div><b style="color:${P0.c}">${P0.n}</b>${P0.riesgo ? ' <em class="riesgo">⚠ Riesgo alto</em>' : ''}<small>${P0.d}</small></div></div>`,
    ).join('') +
    `</div><h4>Combinaciones</h4><p class="in">Hay parejas de pasivas que, con las dos en nivel III o más, se unen en una más fuerte. Se revelan aquí y en la partida (tecla C) cuando las consigues.</p>${filasHtml(s.combinaciones)}<h4>Evoluciones</h4><p class="in">Cuando todos tus espacios están llenos y todas tus pasivas están a nivel III o más, dos de ellas se juntan en una mucho mejor. Eliges la primera en ese momento y cada ? siguiente te ofrece otra. Las combinaciones también evolucionan. El Imán y las pasivas que no atacan solas conservan su efecto al juntarse. Si ya no queda ninguna para ti, el ? te da oro.</p>${evolucionesHtml(s.evoluciones)}`
  );
};

export const otros = () => {
  return `<h4>Pociones (tienda en partida, tecla T)</h4><div class="eg">${POT.map((p, i) => `<div class="ei" style="--ic:${p.col}">${potSvg(i)}<div><b>${p.n}</b><small>Desde nivel ${p.lv} · ${p.p} oro de la misión · ${p.d}</small></div></div>`).join('')}</div><p class="in">Máximo 3 de cada una. Se usan con las teclas 1, 2 y 3.</p>
<h4>Cofres</h4><div style="display:flex;gap:14px;margin:4px 0 8px">${[0, 1, 2].map((tr) => `<div style="text-align:center;font-size:12px"><img src="${chestImg(tr, 0).toDataURL()}" width="72" height="64" style="image-rendering:pixelated"><br>${CHT[tr].n}</div>`).join('')}</div><p>Hay cofres de bronce, plata y oro por el mapa. Al acercarte salen guardianes: derrótalos y quédate junto al cofre para abrirlo. Dan oro, objetos, curación, escudo y pasivas que duran toda la misión.</p><h4>Botín</h4><p>Cada objeto que cae tiene dueño (el que menos lleva). Solo él lo recoge. Si no lo recoge, se va a su Inventario (tecla I) y al terminar la misión pasa a su sección Equipo.</p><h4>Runas</h4><p>En la sección Runas del menú eliges un estilo (Filo, Bastión, Arcano o Viento), una runa de cada pareja y 2 bonos pequeños. Valen en todas las misiones.</p><h4>Plantas de vida</h4><div style="display:flex;gap:14px;align-items:center"><img src="${plantaImg('vida').toDataURL()}" width="60" height="60" alt="" style="image-rendering:pixelated"><p>Quédate junto a una, sin golpearla, para curar ${PLANTA_VIDA.vida * 100} % de vida a todo el equipo y ${PLANTA_VIDA.vidaQuien * 100} % a ti. Vuelven a crecer en ${PLANTA_VIDA.brota} s.</p></div><h4>Plantas de energía</h4><div style="display:flex;gap:14px;align-items:center"><img src="${plantaImg('energia').toDataURL()}" width="60" height="60" alt="" style="image-rendering:pixelated"><p>Quédate junto a una, como con los cofres, para dar ${PLANTA_ENERGIA.energia * 100} % de energía a todo el equipo. Vuelven a crecer en ${PLANTA_ENERGIA.brota} s.</p></div>`;
};
