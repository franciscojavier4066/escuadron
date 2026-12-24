import { prof } from '../../datos/perfil-repositorio.js';
import { DIF } from '../../dominio/mundos/dificultad.js';
import { ITEMS } from '../../dominio/objetos/catalogo.js';
import { POT } from '../../dominio/objetos/pociones.js';
import { $ } from '../comun/dom.js';
import { potSvg } from '../graficos/iconos.js';
import { itemSvg } from '../graficos/objetos-iconos.js';
import { cerrarCombinaciones } from './combinaciones/vista.js';
import { G, idx } from '../partida/estado.js';

let gsKey = '';
export function renderGShop(force) {
  const el = $('gshop');
  if (el.style.display !== 'block' || !G) return;
  const st = G.pl[idx],
    pt = st[25] || [0, 0, 0],
    cap = Math.min(prof.slots, DIF[G.df | 0].sl),
    key = [st[8], pt, prof.lo, cap, st[2] >= 12].join('|');
  if (!force && key === gsKey) return;
  gsKey = key;
  const own = ITEMS.filter((it) => prof.items[it.id]);
  el.innerHTML =
    `<div class="gsh"><b>Tienda</b><span>Oro ${st[8]}</span><button type="button" data-gx="1">Cerrar (T)</button></div><h4>Pociones (máx. 3 de cada una)</h4>` +
    POT.map(
      (p, i) =>
        `<div class="gpo">${potSvg(i)}<span><b>${p.n}</b><small>${p.d} · tienes ${pt[i]} · tecla ${i + 1}</small></span><button type="button" data-bp="${i}" ${st[2] < p.lv || st[8] < p.p || pt[i] >= 3 ? 'disabled' : ''}>${st[2] < p.lv ? 'Nivel ' + p.lv : p.p + ' oro'}</button></div>`,
    ).join('') +
    `<h4>Tus objetos (${prof.lo.length}/${cap} espacios)</h4>` +
    (own.length
      ? own
          .map((it) => {
            const eq = prof.lo.includes(it.id);
            return `<div class="gpo">${itemSvg(it)}<span><b>${it.n}</b><small>Nv ${it.lv} · ${it.d}</small></span><button type="button" data-ge="${it.id}" class="${eq ? 'on' : ''}">${eq ? 'Quitar' : 'Equipar'}</button></div>`;
          })
          .join('')
      : '<p class="sub">Aún no tienes objetos.</p>');
}
export function toggleGShop() {
  const el = $('gshop');
  el.style.display = el.style.display === 'block' ? 'none' : 'block';
  if (el.style.display === 'block') {
    $('gbag').style.display = 'none';
    cerrarCombinaciones();
  }
  renderGShop(true);
}
