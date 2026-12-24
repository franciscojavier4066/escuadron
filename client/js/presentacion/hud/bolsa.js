import { inst, prof } from '../../datos/perfil-repositorio.js';
import { me } from '../../datos/sala.js';
import { QC, QN, idec } from '../../dominio/objetos/calidad.js';
import { ITEMS } from '../../dominio/objetos/catalogo.js';
import { $ } from '../comun/dom.js';
import { itemSvg } from '../graficos/objetos-iconos.js';
import { cerrarCombinaciones } from './combinaciones/vista.js';
import { dollHtml } from '../menu/heroe.js';
import { G, idx } from '../partida/estado.js';

let bagKey = '';
export function toggleBag() {
  const el = $('gbag');
  el.style.display = el.style.display === 'block' ? 'none' : 'block';
  if (el.style.display === 'block') {
    $('gshop').style.display = 'none';
    cerrarCombinaciones();
  }
  renderBag(true);
}
export function renderBag(force) {
  if (!G || idx < 0) return;
  const st = G.pl[idx],
    fc = (Array.isArray(st[16]) ? st[16] : []).map((c) => idec(+c || 0)).filter((d) => ITEMS[d.i]);
  const bn = $('bagn');
  if (bn) bn.textContent = fc.length;
  const el = $('gbag');
  if (el.style.display !== 'block') return;
  const key = fc.map((d) => d.i + ':' + d.q).join(',') + '|' + st[2] + '|' + prof.lo.join(',');
  if (!force && key === bagKey) return;
  bagKey = key;
  const cap = 16,
    seen = {};
  let gold = 0;
  const cells = fc.map((d) => {
    const it = ITEMS[d.i],
      q = d.q || 0,
      had = prof.items[it.id] || seen[it.id];
    let tag;
    if (!had) {
      tag = 'Nuevo';
      seen[it.id] = 1;
    } else if (q > (seen[it.id] ? 0 : inst(it.id).q)) {
      tag = 'Mejor';
      seen[it.id] = 1;
    } else {
      tag = '+' + Math.floor(it.p * 0.3) + ' oro';
      gold += Math.floor(it.p * 0.3);
    }
    return `<div class="bagc" title="${it.n} · ${it.d}">${itemSvg(it)}<span style="color:${QC[q]}">${it.n.split(' ')[0]}</span><small>${q ? QN[q] : 'Nv ' + it.lv} · ${tag}</small></div>`;
  });
  for (let k = fc.length; k < cap; k++) cells.push('<div class="bagc e"></div>');
  el.innerHTML = `<div class="gsh"><b>Inventario</b><span>Botín ${fc.length}/${cap}</span><button type="button" data-gbx="1">Cerrar (I)</button></div><h4 class="wsh" style="margin-top:6px">Tu equipo · nivel ${st[2] || 1}</h4><p class="sub" style="font-size:12px;margin:0 0 6px">Las piezas grises se activan al llegar a su nivel. Para cambiarlas usa la tienda (T).</p>${dollHtml(+st[2] || 1, me.rl)}<h4 class="wsh" style="margin-top:10px">Botín de la misión</h4><p class="sub" style="font-size:12.5px;margin:6px 0">Empieza vacío en cada misión. Lo que recoges se guarda aquí y pasa a tu perfil al terminar, aunque pierdas. Cada objeto que cae tiene dueño: el aro de color y el nombre te dicen de quién es.${gold ? ` Los repetidos te darán ${gold} de oro.` : ''}</p><div class="bagg">${cells.join('')}</div>`;
}
export function setBagKey(v) {
  return (bagKey = v);
}
export function iniciarBolsa() {
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-gbx]')) toggleBag();
  });
}
