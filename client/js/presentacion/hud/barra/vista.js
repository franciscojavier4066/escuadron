import { ROMANO } from '../../../dominio/partida/pasivas-catalogo.js';
import { $, esc, pintarSiCambia } from '../../comun/dom.js';
import { ICONOS_EVOLUCION } from '../../graficos/evoluciones-iconos.js';
import { SLOTC } from '../../graficos/figuras.js';
import { PASI, STI, SVEI, SVI } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { barraEfectividad, claseEfectividad, textoEfectividad } from '../../menu/equipo/efectividad.js';

const EFECTOS = {
  veneno: 'color:#a3e635;border-color:#84cc16',
  fuego: 'color:#fdba74;border-color:#f97316',
  hielo: 'color:#bae6fd;border-color:#38bdf8',
  marca: 'color:#fecdd3;border-color:#e11d48',
  sello: 'color:#a7f3d0;border-color:#34d399',
  fantasma: 'color:#bae6fd;border-color:#7dd3fc',
  debil: 'color:#e9d5ff;border-color:#c084fc',
  curacion: 'color:#4ade80;border-color:#4ade80',
  furia: 'color:#ff6b6b;border-color:#ff6b6b',
  pacto: 'color:#fff;border-color:#ff3b5c;background:#7f1021',
};
const companeroHtml = (c, i) =>
  `<div class="tm ${c.caido ? 'dead' : ''} ${c.yo ? 'yo' : ''}" style="--c:${SLOTC[i]}"><div class="n"><span>${esc(c.nombre)}</span><span>${c.nota}</span></div><div class="hpb"><i style="width:${c.vida}%"></i></div></div>`;
const efectoHtml = (e) => `<span style="${EFECTOS[e.id]}">${e.texto}</span>`;
const pasivasHtml = (p) =>
  p
    ? `<span class="svg">${p.supremas.map((E) => `<b class="svs evo sup" style="--ic:${E.c}" title="★★ ${E.n}: ${E.d}">${ICONOS_EVOLUCION[E.u]}<i>★★</i></b>`).join('')}${p.evoluciones.map((E) => `<b class="svs evo" style="--ic:${E.c}" title="★ ${E.n}: ${E.d}">${SVEI[E.e]}<i>★</i></b>`).join('')}${p.sueltas.map((s) => `<b class="svs ${s.riesgo ? 'peligro' : ''}" style="--ic:${s.c}" title="${s.n} nivel ${s.nivel}: ${s.d}">${SVI[s.i]}<i>${ROMANO[s.nivel]}</i></b>`).join('')}${'<b class="svs emp" title="Espacio libre para una pasiva: recoge un ?">?</b>'.repeat(p.libres)}</span>`
    : '';
const tesoroHtml = (t) =>
  `<b class="pai" style="--ic:${t.c}" title="${t.n}: ${t.d}${t.veces > 1 ? ' (×' + t.veces + ')' : ''} · bonificación de tesoro">${PASI[t.k]}${t.veces > 1 ? `<i>×${t.veces}</i>` : ''}</b>`;
const objetoHtml = ({ it, activo, efectividad, estado }) =>
  `<b class="iti ${activo ? '' : 'off'} ${claseEfectividad(estado)}" style="--ic:${it.col}" title="${it.n} · ${activo ? 'activo' : 'se activa en nivel ' + it.lv} · ${textoEfectividad({ efectividad, estado })}">${itemSvg(it, 30)}${activo ? '' : `<i>${it.lv}</i>`}${barraEfectividad({ efectividad, estado })}</b>`;
const estadisticaHtml = (e) => `<b title="${e.n}: ${e.v}" style="--c:${e.c}">${STI[e.icono]}<span>${e.v}</span></b>`;

function pintarRecarga(el, { recarga, texto }) {
  el.querySelector('.cd').style.setProperty('--falta', recarga);
  el.querySelector('.t').textContent = texto;
}
function pintarHabilidad(a) {
  const el = $('ab_' + a.k);
  $('dm_' + a.k).textContent = a.dano;
  el.classList.toggle('lock', a.bloqueada);
  el.classList.toggle('can', a.sePuedeSubir);
  el.classList.toggle('noen', a.sinEnergia);
  el.querySelector('.up').innerHTML = a.botonSubir.replace(/ (.+)/, ' <span>$1</span>');
  el.querySelector('.rk').innerHTML = Array.from(
    { length: a.rangoMax },
    (_, i) => `<i class="${i < a.rango ? 'on' : ''}"></i>`,
  ).join('');
  pintarRecarga(el, a);
}
function pintarPocion(p, i) {
  const n = $('potn' + i);
  n.textContent = p.cantidad;
  n.parentNode.classList.toggle('zero', p.apagada);
  $('pf' + i).style.height = p.lleno + '%';
}
export function pintarBarra(v) {
  $('team').innerHTML = v.equipo.map(companeroHtml).join('');
  $('objetivo').textContent = v.objetivo;
  $('lvl').textContent = v.nivel;
  $('xpb').style.width = v.xp + '%';
  $('hpb').style.width = v.vida.ancho + '%';
  $('shb').style.width = v.vida.escudo + '%';
  $('hpt').textContent = v.vida.texto;
  $('enb').style.width = v.energia.ancho + '%';
  $('ent').textContent = v.energia.texto;
  v.pociones.forEach(pintarPocion);
  v.habilidades.forEach(pintarHabilidad);
  v.hechizos.forEach((h) => pintarRecarga($('ab_' + h.k), h));
  $('herreroBtn').hidden = !v.herrero;
  pintarSiCambia('efectos', v.efectos.map(efectoHtml).join(''));
  pintarSiCambia('stats', `<div class="itr">${pasivasHtml(v.pasivas)}${v.tesoros.map(tesoroHtml).join('')}</div>`);
  pintarSiCambia('objetos', v.objetos.map(objetoHtml).join(''));
  pintarSiCambia('stc', v.estadisticas.map(estadisticaHtml).join(''));
}
