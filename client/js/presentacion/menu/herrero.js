import { prof, saveProf } from '../../datos/perfil-repositorio.js';
import { syncMe } from '../../datos/sala.js';
import { ITEM, ITEMS } from '../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../dominio/objetos/equipo.js';
import { MATS, smCost } from '../../dominio/objetos/mejora.js';
import { $ } from '../comun/dom.js';
import { matSvg } from '../graficos/iconos.js';
import { itemSvg } from '../graficos/objetos-iconos.js';
import { G, idx } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';

export let SMU = { mid: '', ru: [0, 0, 0, 0], bu: [0, 0, 0, 0] };
function smRun() {
  if (!G) return [0, 0, 0, 0];
  if (SMU.mid !== G.mid) SMU = { mid: G.mid, ru: [0, 0, 0, 0], bu: [0, 0, 0, 0] };
  const st = G.pl[idx] || [];
  return Array.isArray(st[36]) ? st[36] : [0, 0, 0, 0];
}
function smAvail() {
  const run = smRun();
  return [0, 1, 2, 3].map(
    (i) => Math.max(0, Math.min(prof.mat[i], (prof.bag[i] || 0) - SMU.bu[i])) + Math.max(0, (run[i] | 0) - SMU.ru[i]),
  );
}
function smHtml(msg) {
  const av = smAvail(),
    own = ITEMS.filter((it) => prof.items[it.id]).sort((a, b) => prof.lo.includes(b.id) - prof.lo.includes(a.id) || b.lv - a.lv);
  return (
    `<p class="in">Mejora cualquier objeto hasta +9: cada nivel le da +7 % a todas sus estadísticas. Si falla, el objeto baja un nivel (nunca se rompe) y pierdes el oro y los materiales. Los cambios valen desde ya.</p><div class="smh"><span>Oro: <b>${prof.gold}</b></span>${MATS.map((m, i) => `<span>${matSvg(i)} ${m.n}: <b>${av[i]}</b></span>`).join('')}</div>${msg ? `<p class="smm">${msg}</p>` : ''}<div class="achg">` +
    own
      .map((it) => {
        const lv = (prof.up || {})[it.id] | 0,
          c = smCost(lv + 1),
          ok = c && prof.gold >= c.g && c.m.every(([i, n]) => av[i] >= n);
        return `<div class="ach ${lv ? 'ok' : ''}"><div class="ai" style="filter:none;opacity:1">${itemSvg(it, 34)}</div><div style="flex:1;min-width:0"><b>${it.n}${lv ? ' +' + lv : ''}</b><small>Nv ${it.lv} · ${kindTxt(it.id)}${prof.lo.includes(it.id) ? ' · equipado' : ''}</small>${c ? `<small>A +${lv + 1}: ${Math.round(c.p * 100)} % de éxito · ${c.g} oro · ${c.m.map(([i, n]) => n + ' ' + MATS[i].n.toLowerCase()).join(' · ')}</small><button type="button" class="btn ${ok ? 'pri' : ''}" data-smup="${it.id}" ${ok ? '' : 'disabled'} style="margin-top:6px;padding:6px 12px">Mejorar a +${lv + 1}</button>` : '<small>Nivel máximo</small>'}</div></div>`;
      })
      .join('') +
    '</div>'
  );
}
export function openSmith(msg) {
  $('enc').querySelector('.ench b').textContent = 'Herrero';
  $('encTabs').innerHTML = '';
  $('encC').innerHTML = smHtml(msg);
  $('enc').style.display = 'flex';
}
export function smUpgrade(id) {
  const lv = (prof.up || {})[id] | 0,
    c = smCost(lv + 1);
  if (!c || !prof.items[id]) return;
  const av = smAvail();
  if (prof.gold < c.g || !c.m.every(([i, n]) => av[i] >= n)) return;
  const run = smRun();
  prof.gold -= c.g;
  for (const [i, n] of c.m) {
    let need = n;
    const r = Math.min(need, Math.max(0, (run[i] | 0) - SMU.ru[i]));
    SMU.ru[i] += r;
    need -= r;
    if (need > 0) {
      prof.mat[i] -= need;
      SMU.bu[i] += need;
    }
  }
  const win = Math.random() < c.p;
  prof.up = prof.up || {};
  prof.up[id] = win ? lv + 1 : Math.max(0, lv - 1);
  if (!prof.up[id]) delete prof.up[id];
  saveProf();
  syncMe();
  sfx(win ? 'lvl' : 'no');
  openSmith(
    win ? `✔ ¡Éxito! ${ITEM[id].n} ahora es +${lv + 1}.` : `✖ Falló. ${ITEM[id].n} bajó a ${lv - 1 > 0 ? '+' + (lv - 1) : '+0'}.`,
  );
}
