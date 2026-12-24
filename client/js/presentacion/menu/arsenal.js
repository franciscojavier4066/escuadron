import { inst, prof } from '../../datos/perfil-repositorio.js';
import { IPAS, QC, QN, affTxt, rollAff } from '../../dominio/objetos/calidad.js';
import { ITEMS, ROLN, rolOk } from '../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../dominio/objetos/equipo.js';
import { SETS } from '../../dominio/objetos/sets.js';
import { $ } from '../comun/dom.js';
import { itemSvg } from '../graficos/objetos-iconos.js';
import { forjaHielo, forjaHtml, gemHtml, sockHtml } from './forja.js';

export let INV_SEL;
export function renderArsenal() {
  const own = ITEMS.filter((it) => !!prof.items[it.id]).sort(
    (a, b) => prof.lo.includes(b.id) - prof.lo.includes(a.id) || a.lv - b.lv,
  );
  if (!own.some((it) => it.id === INV_SEL)) INV_SEL = own[0]?.id;
  const grid = own.length
    ? `<div class="igrid">${own
        .map((it) => {
          const eq = prof.lo.includes(it.id),
            o = inst(it.id),
            u = (prof.up || {})[it.id] | 0;
          return `<button type="button" class="ig ${eq ? 'eq' : ''} ${it.id === INV_SEL ? 'sel' : ''} ${it.rol && !rolOk(it.rol, prof.role) ? 'no' : ''}" style="--ic:${o.q ? QC[o.q] : it.col}" data-isel="${it.id}" title="${it.n}${u ? ' +' + u : ''} · ${kindTxt(it.id)} · Nivel ${it.lv}${eq ? ' · equipado' : ''}">${itemSvg(it, 38)}<i>Nv ${it.lv}</i>${u ? `<em>+${u}</em>` : ''}${eq ? '<b>✔</b>' : ''}</button>`;
        })
        .join(
          '',
        )}</div><p class="slotinfo" style="margin:0 0 6px">Toca un objeto para ver su detalle abajo; tócalo otra vez (o usa «Equipar») para ponértelo o quitártelo.</p>`
    : '';
  $('inv').innerHTML =
    grid +
    (own.length
      ? own
          .filter((it) => it.id === INV_SEL)
          .map((it) => {
            const eq = prof.lo.includes(it.id),
              o = inst(it.id),
              A = rollAff(ITEMS.indexOf(it), o.q, o.sd);
            return `<div class="item ${eq ? 'eq' : ''}" style="--ic:${it.col}"><span class="gem">${itemSvg(it)}</span><span>${it.n}${(prof.up || {})[it.id] ? ` <b style="color:#fbbf24">+${prof.up[it.id]}</b>` : ''}${o.q ? ` <b style="color:${QC[o.q]}">${QN[o.q]}</b>` : ''}${it.set ? ` <b style="color:${SETS[it.set].c}">${SETS[it.set].q}</b><span class="settag" style="border-color:${SETS[it.set].c};color:${SETS[it.set].c}">${SETS[it.set].n}</span>` : ''}${it.rol ? `<span class="settag" style="${!rolOk(it.rol, prof.role) ? 'border-color:#64748b;color:#94a3b8' : ''}">Solo ${ROLN[it.rol]}</span>` : ''}</span><button data-eq="${it.id}">${eq ? 'Quitar' : 'Equipar'}</button><small><span class="lv">Nv ${it.lv}</span> · ${kindTxt(it.id)} · ${it.d}${A.x.length ? `<br><span style="color:${A.dq ? SETS[A.dq].c : QC[o.q]}">${A.x.map(affTxt).join(' · ')}</span>` : ''}${A.ps ? `<br><b style="color:#ff3b5c">${IPAS[A.ps][0]}:</b> ${IPAS[A.ps][1]}` : ''}${sockHtml(it.id)}</small></div>`;
          })
          .join('')
      : '<p class="empty">Aún no tienes objetos. Los monstruos los sueltan (los jefes siempre) y también puedes comprarlos.</p>');
  $('forja').innerHTML = forjaHtml() + forjaHielo() + gemHtml() + '<div id="forjaMsg"></div>';
  $('shop').innerHTML = ITEMS.filter((it) => !it.nobuy)
    .sort((a, b) => a.lv - b.lv)
    .map(
      (it) =>
        `<div class="item" style="--ic:${it.col}"><span class="gem">${itemSvg(it)}</span><span>${it.n}</span><button data-buy="${it.id}" ${prof.items[it.id] || prof.gold < it.p ? 'disabled' : ''}>${prof.items[it.id] ? 'Ya lo tienes' : it.p + ' oro'}</button><small><span class="lv">Nv ${it.lv}</span> · ${kindTxt(it.id)} · ${it.d}</small></div>`,
    )
    .join('');
  $('goldPill').textContent = prof.gold;
}
export function flashMsg(t) {
  $('lobbyMsg').textContent = t;
}
export function setINV_SEL(v) {
  return (INV_SEL = v);
}
