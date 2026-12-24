import { prof } from '../../datos/perfil-repositorio.js';
import { DSET, HSET, ITEM, ROLN } from '../../dominio/objetos/catalogo.js';
import { GEMLV, GEMS, GK, SOCK } from '../../dominio/objetos/piedras.js';
import { $ } from '../comun/dom.js';
import { gemSvg } from '../graficos/iconos.js';
import { itemSvg } from '../graficos/objetos-iconos.js';
import { flashMsg } from './arsenal.js';

export function forjaHtml() {
  const e = prof.esc || 0;
  return `<div class="forja"><div class="fh"><b>Forja de escamas</b><span>🐉 ${e} escamas</span></div><small>El Dragón de la Catacumba suelta escamas siempre (2 en Difícil, 3 en Experto, 4 en Diabólico) y tiene 10 % de soltar una pieza. Con 10 escamas eliges la pieza que te falta. También puede soltar piedras de dragón (35 % en Difícil, 50 % en Experto, 75 % en Diabólico).</small><div class="fl">${DSET.map(
    (id) => {
      const it = ITEM[id],
        h = !!prof.items[id];
      return `<button type="button" data-forja="${id}" ${h || e < 10 ? 'disabled' : ''} title="${it.n} · ${it.d}${it.rol ? ' · solo ' + ROLN[it.rol] : ''}">${itemSvg(it, 34)}<span>${it.n}</span><i>${h ? '✓ Ya la tienes' : 'Forjar: 10 escamas'}</i></button>`;
    },
  ).join('')}</div></div>`;
}
export function forjaHielo() {
  const e = prof.pie || 0;
  return `<div class="forja" style="border-color:#7dd3fc77;background:linear-gradient(#0c1f33,#08121e)"><div class="fh"><b style="color:#bae6fd">Forja de pieles de hielo</b><span style="color:#e0f2fe">❄ ${e} pieles</span></div><small>El Rey Troll de Escarcha (Glaciar Eco) suelta pieles de hielo siempre (1 en Normal, 2 en Difícil, 3 en Experto, 4 en Diabólico) y desde Difícil tiene 10 % de soltar una pieza. Con 10 pieles eliges la pieza que te falta.</small><div class="fl">${HSET.map(
    (id) => {
      const it = ITEM[id],
        h = !!prof.items[id];
      return `<button type="button" data-forja="${id}" style="border-color:#1e4f7a;background:#0a1626" ${h || e < 10 ? 'disabled' : ''} title="${it.n} · ${it.d}${it.rol ? ' · solo ' + ROLN[it.rol] : ''}">${itemSvg(it, 34)}<span>${it.n}</span><i>${h ? '✓ Ya la tienes' : 'Forjar: 10 pieles'}</i></button>`;
    },
  ).join('')}</div></div>`;
}
export function gemHtml() {
  return `<div class="forja gemp"><div class="fh"><b>Piedras de dragón</b><span>${((n) => (n === 1 ? '1 piedra guardada' : n + ' piedras guardadas'))(GK.reduce((a, k) => a + (prof.gm[k] || 0), 0))}</span></div><small>Colócalas en tus armas, escudos o armaduras desde el inventario (una por objeto). Solo funcionan cuando llegas a <b>nivel ${GEMLV}</b> en la misión, así que elige bien dónde ponerlas.</small><div class="gl">${GK.map((k) => `<div>${gemSvg(k, 26)}<span><b style="color:${GEMS[k].c}">${GEMS[k].n} ×${prof.gm[k] || 0}</b><br>${GEMS[k].d[0].toUpperCase() + GEMS[k].d.slice(1)}</span></div>`).join('')}</div></div>`;
}
export function sockHtml(id) {
  if (!SOCK[id]) return '';
  const g = prof.sk[id];
  if (g)
    return `<div class="sock">${gemSvg(g, 18)}<b style="color:${GEMS[g].c}">${GEMS[g].n}</b><span>(funciona en nivel ${GEMLV})</span><button type="button" data-unsock="${id}">Sacar</button></div>`;
  const av = GK.filter((k) => prof.gm[k] > 0);
  return `<div class="sock"><span>Hueco para piedra:</span>${av.length ? av.map((k) => `<button type="button" data-sock="${id}" data-g="${k}" title="${GEMS[k].n}: ${GEMS[k].d}">${gemSvg(k, 16)}</button>`).join('') : '<i>vacío</i>'}</div>`;
}
export function flashForja(t) {
  const el = $('forjaMsg');
  if (el) el.textContent = t;
  flashMsg(t);
}
