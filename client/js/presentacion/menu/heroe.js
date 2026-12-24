import { inst, prof } from '../../datos/perfil-repositorio.js';
import { CLS, CLS_IDS, ROLES, ROLE_IDS } from '../../dominio/heroes/heroes.js';
import { IPAS, QC, QN, affTxt, rollAff } from '../../dominio/objetos/calidad.js';
import { ITEM, ITEMS, ROLN, rolOk } from '../../dominio/objetos/catalogo.js';
import { KIND, KINDN, SLOTMAX, kindTxt, slotPrice } from '../../dominio/objetos/equipo.js';
import { GEMLV, GEMS } from '../../dominio/objetos/piedras.js';
import { SETS } from '../../dominio/objetos/sets.js';
import { $ } from '../comun/dom.js';
import { heroImg } from '../graficos/heroes-sprites.js';
import { gemSvg } from '../graficos/iconos.js';
import { itemSvg } from '../graficos/objetos-iconos.js';
import { abDmgTxt, costTxt } from '../textos.js';

export let nameT;
export function renderHero() {
  const cl = CLS(prof.role);
  $('roleBtns').innerHTML = CLS_IDS.map(
    (r) =>
      `<button type="button" data-r="${r}" aria-pressed="${cl === r}">${heroImg(cl === r ? prof.role : r, 1.9)}${ROLES[r].n}</button>`,
  ).join('');
  $('heroBtns').innerHTML = ROLE_IDS.filter((id) => CLS(id) === cl)
    .map((id) => {
      const R = ROLES[id];
      return `<button type="button" data-h="${id}" aria-pressed="${prof.role === id}"><span style="float:left;margin-right:8px">${heroImg(id, 1.6)}</span><b>${R.hn}</b><small>${R.pas[0]}: ${R.pas[1]}</small></button>`;
    })
    .join('');
  const R = ROLES[prof.role];
  $('kit').innerHTML =
    `<div><kbd>P</kbd><span><b>Pasiva · ${R.pas[0]}</b>${R.pas[1]}</span></div><div><kbd>🖱</kbd><span><b>Ataque básico</b>${R.melee ? 'Golpe cuerpo a cuerpo en cono' : 'Disparo a distancia'} · ${Math.round(R.hp)} vida · ${R.ar} armadura · ${R.mr} res. mágica</span></div>` +
    ['q', 'w', 'e', 'r']
      .map(
        (k) =>
          `<div class="${k === 'r' ? 'ult' : ''}"><kbd>${k.toUpperCase()}</kbd><span><b>${R.ab[k][0]} · ${R.ab[k][1]} s · ${costTxt(prof.role, k)}${k === 'r' ? ' · nivel 6' : ''}</b>${R.ab[k][2]}${abDmgTxt(prof.role, k)}</span></div>`,
      )
      .join('');
  $('slots').innerHTML = dollHtml();
}
const DOLL = [
  ['casco', 1, 1],
  ['arma', 1, 2],
  ['guantes', 1, 3],
  ['cinturon', 1, 4],
  ['amuleto', 3, 1],
  ['mano', 3, 2],
  ['anillo', 3, 3],
  ['capa', 3, 4],
];
function dollCell(k, c, r, lvl) {
  const id = prof.lo.find((x) => KIND[x] === k),
    it = ITEM[id],
    pos = `grid-column:${c};grid-row:${r}`;
  if (!it)
    return `<div class="dc emp" style="${pos}" title="${KINDN[k][0].toUpperCase() + KINDN[k].slice(1)}: vacío"><span>${KINDN[k]}</span></div>`;
  const oq = inst(it.id).q,
    u = (prof.up || {})[it.id] | 0,
    act = lvl == null || lvl >= it.lv;
  return `<button type="button" class="dc on ${act ? '' : 'off'} ${lvl != null && act ? 'lit' : ''}" style="${pos};--ic:${oq ? QC[oq] : it.col}" ${lvl == null ? `data-un="${it.id}"` : ''} title="${it.n}${u ? ' +' + u : ''}${oq ? ' ' + QN[oq] : ''} · ${kindTxt(it.id)} · Nivel ${it.lv}${lvl == null ? ' · clic para quitar' : act ? ' · activo' : ' · se activa en nivel ' + it.lv}">${itemSvg(it, 40)}<i>Nv ${it.lv}</i>${u ? `<em>+${u}</em>` : ''}</button>`;
}
export function dollHtml(lvl, rl) {
  const cap = prof.slots,
    used = prof.lo.length,
    inG = lvl != null;
  const head = inG
    ? ''
    : `<div class="dhead"><span>Piezas equipadas: <b>${used}/${cap}</b>${cap < SLOTMAX ? ' · ' : ''}</span>${cap < SLOTMAX ? `<button type="button" class="dbuy" data-bs="1" ${prof.gold < slotPrice(cap + 1) ? 'disabled' : ''}>+1 espacio · ${slotPrice(cap + 1)} oro</button>` : ''}</div><p class="slotinfo" style="margin:2px 0 8px">Cada pieza va en su casilla. Puedes llenar tantas casillas como espacios tengas (en partida se usan hasta 8 en Normal/Difícil y 10 en Experto/Diabólico).</p>`;
  return (
    head +
    `<div class="doll">${DOLL.map(([k, c, r]) => dollCell(k, c, r, lvl)).join('')}<div class="dhero" style="grid-column:2;grid-row:1/4">${heroImg(rl || prof.role, inG ? 3.6 : 4.6)}</div>${dollCell('armadura', 2, 4, lvl).replace('grid-column:2', 'grid-column:2;justify-self:start')}${dollCell('botas', 2, 4, lvl).replace('grid-column:2', 'grid-column:2;justify-self:end')}</div>` +
    (inG ? '' : eqStats())
  );
}
function eqStats() {
  const L0 = prof.lo.map((id) => ITEM[id]).filter(Boolean);
  if (!L0.length) return '<p class="slotinfo">Equipa objetos desde el inventario para ver sus estadísticas.</p>';
  const SN = {
      hp: ['Vida', 0, ''],
      atk: ['Ataque', 0, ''],
      ar: ['Armadura', 0, ''],
      mr: ['Res. mágica', 0, ''],
      sh: ['Escudo', 0, ''],
      crit: ['Crítico', 1, ' %'],
      dmg: ['Daño', 1, ' %'],
      ls: ['Robo de vida', 1, ' %'],
      cdr: ['Vel. de habilidades', 1, ' %'],
      jump: ['Recarga del destello', 1, ' %'],
      ap: ['Poder de habilidad', 0, ''],
      mpen: ['Pen. mágica', 0, ''],
      apen: ['Pen. de armadura', 0, ''],
      ms: ['Vel. de movimiento', 1, ' %'],
      as: ['Vel. de ataque', 1, ' %'],
    },
    T = {};
  const add = (k, v) => {
    T[k] = (T[k] || 0) + v;
  };
  const rows = L0.map((it) => {
    const o = inst(it.id),
      A = rollAff(ITEMS.indexOf(it), o.q, o.sd),
      off = !rolOk(it.rol, prof.role);
    if (!off) {
      for (const [k, v] of Object.entries(it.s)) add(k, v);
      A.x.forEach(([k, v]) => add(k, v));
    }
    return `<div class="eqr" style="--ic:${o.q ? QC[o.q] : it.col}">${itemSvg(it, 32)}<div><b>${it.n}${o.q ? ` <span style="color:${QC[o.q]}">${QN[o.q]}</span>` : ''}${it.set ? ` <span style="color:${SETS[it.set].c}">${SETS[it.set].q}</span>` : ''}</b><small><span class="lv">Nv ${it.lv}</span> · ${kindTxt(it.id)} · ${it.d}${off ? `<br><b style="color:#94a3b8">Inactivo: solo funciona con ${ROLN[it.rol]}</b>` : ''}${prof.sk[it.id] ? `<br><span style="color:${GEMS[prof.sk[it.id]].c}">${gemSvg(prof.sk[it.id], 14)} ${GEMS[prof.sk[it.id]].n}: ${GEMS[prof.sk[it.id]].d} (en nivel ${GEMLV})</span>` : ''}${A.x.length ? `<br><span style="color:${A.dq ? SETS[A.dq].c : QC[o.q]}">${A.x.map(affTxt).join(' · ')}</span>` : ''}${A.ps ? `<br><b style="color:#ff3b5c">${IPAS[A.ps][0]}:</b> ${IPAS[A.ps][1]}` : ''}</small></div></div>`;
  }).join('');
  const tot = Object.keys(SN)
    .filter((k) => T[k])
    .map((k) => {
      const [n, p, u] = SN[k];
      return `<span><b>+${p ? Math.round(T[k] * 100) : Math.round(T[k])}${u}</b>${n}</span>`;
    })
    .join('');
  const setH = Object.keys(SETS)
    .filter((k) => L0.some((it) => it.set === k))
    .map((k) => {
      const S0 = SETS[k],
        dn = L0.filter((it) => it.set === k && rolOk(it.rol, prof.role)).length;
      return `<div class="eqtot" style="border-color:${S0.c}88"><h4 style="color:${S0.c}">${S0.n} (${dn}/10 piezas activas)</h4>${S0.b.map(([n, t]) => `<small style="color:${dn >= n ? S0.c : 'var(--mute)'}">${dn >= n ? '✔' : '○'} ${n} piezas: ${t}</small>`).join('')}</div>`;
    })
    .join('');
  return (
    setH +
    `<div class="eqtot"><h4>Total del equipo</h4><div>${tot}</div><small>Cada objeto se activa al llegar a su nivel en la misión.</small></div><div class="eqlist">${rows}</div>`
  );
}
export function setNameT(v) {
  return (nameT = v);
}
