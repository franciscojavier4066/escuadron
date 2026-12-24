import { inst, prof, saveProf } from '../../datos/perfil-repositorio.js';
import { hostG, me, myPeer, push, setHostG } from '../../datos/sala.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { CURM, ZN } from '../../dominio/mundos/mapa.js';
import { CATA, WORLDS } from '../../dominio/mundos/mundos.js';
import { defMap, wpOf } from '../../dominio/mundos/progreso.js';
import { QC, QN, idec } from '../../dominio/objetos/calidad.js';
import { ITEM, ITEMS } from '../../dominio/objetos/catalogo.js';
import { GEMS, GK } from '../../dominio/objetos/piedras.js';
import { endHost } from '../../dominio/partida/crear.js';
import { H, setH } from '../../dominio/partida/estado.js';
import { ACH, BKK, achVal } from '../../dominio/perfil/logros.js';
import { $, esc } from '../comun/dom.js';
import { setMode } from '../comun/modo.js';
import { SLOTC } from '../graficos/figuras.js';
import { gemSvg } from '../graficos/iconos.js';
import { itemSvg } from '../graficos/objetos-iconos.js';
import { cerrarCombinaciones } from '../hud/combinaciones/vista.js';
import { SMU } from '../menu/herrero.js';
import { renderMenu } from '../menu/menu.js';
import { pintarPanel } from '../tutorial/vista.js';
import { G, done, setG, setL } from './estado.js';

export function finish(g, reason) {
  if (!g || done.has(me.mid)) return;
  done.add(me.mid);
  if (g.tu) {
    toMenu(); // la práctica no da oro, objetos ni historial
    return;
  }
  const i = g.ps.indexOf(myPeer),
    st = i >= 0 ? g.pl[i] : null;
  if (st) {
    const fc = (Array.isArray(st[16]) ? st[16] : []).map((c) => idec(+c || 0)).filter((d) => ITEMS[d.i]),
      found = fc.map((d) => ITEMS[d.i].id);
    const won = reason === 'Victoria' || (g.pw == null && !!g.win),
      gr = Math.max(0, +st[8] || 0),
      gk = won ? gr : Math.floor(gr * 0.7);
    g.gr = gr;
    g.gk = gk;
    prof.gold += gk;
    prof.esc = (prof.esc || 0) + Math.max(0, +st[28] || 0);
    {
      const mt = Array.isArray(st[36]) ? st[36] : [];
      const used = SMU.mid === g.mid ? SMU.ru : [0, 0, 0, 0];
      prof.mat = [0, 1, 2, 3].map((i) => (prof.mat[i] || 0) + Math.max(0, Math.min(40, (+mt[i] || 0) - used[i])));
      g.mats = mt;
    }
    prof.pie = (prof.pie || 0) + Math.max(0, Math.min(8, +st[32] || 0));
    if (+st[28]) g.esc = +st[28];
    if (Array.isArray(st[29]))
      st[29].forEach((n, i) => {
        if (GK[i]) prof.gm[GK[i]] = (prof.gm[GK[i]] || 0) + Math.max(0, Math.min(5, +n || 0));
      });
    fc.forEach((d) => {
      const id = ITEMS[d.i].id,
        val = d.q ? { q: d.q, sd: d.sd } : 1;
      if (!prof.items[id]) prof.items[id] = val;
      else {
        if (d.q > inst(id).q) prof.items[id] = val;
        prof.gold += Math.floor(ITEM[id].p * 0.3);
      }
    });
    {
      const W0 = WORLDS[g.wd | 0];
      g.mpn = W0?.maps?.[g.mp | 0]?.n || '';
      if (g.cat) g.mpn = CATA.n;
      if ((reason === 'Victoria' || g.cat) && W0?.maps) {
        const b = wpOf(prof, g.wd | 0).slice(),
          was = b[g.mp | 0];
        b[g.mp | 0] = Math.max(was, g.df | 0);
        prof.wp = { ...prof.wp, [W0.id]: b };
        if (was < 0) {
          const nx =
            (g.mp | 0) + 1 < W0.maps.length ? W0.maps[(g.mp | 0) + 1].n : WORLDS[(g.wd | 0) + 1] ? WORLDS[(g.wd | 0) + 1].n : '';
          g.unl =
            WORLDS[(g.wd | 0) + 1] && WORLDS[(g.wd | 0) + 1].soon && (g.mp | 0) + 1 >= W0.maps.length
              ? WORLDS.filter((w) => !w.soon && w.req === (g.wd | 0))
                  .map((w) => w.n)
                  .join(', ')
              : nx;
        }
        me.wm = defMap(prof);
      }
    }
    prof.tot.m++;
    if (reason === 'Victoria') prof.tot.win++;
    prof.tot.k += +st[13] || 0;
    prof.tot.best = Math.max(prof.tot.best, +(g.zr || 0));
    {
      const b = Array.isArray(st[35]) ? st[35] : [];
      BKK.forEach((k, j) => (prof.bk[k] = (prof.bk[k] || 0) + Math.max(0, Math.min(60, +b[j] || 0))));
      g.ach = [];
      for (const a of ACH)
        if (!prof.ach[a.id] && achVal(a, prof) >= a.n) {
          prof.ach[a.id] = Date.now();
          prof.gold += a.g;
          g.ach.push(a);
        }
    }
    prof.hist.unshift({
      d: new Date().toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }),
      rl: me.rl,
      r: reason + (g.mpn ? ' · ' + g.mpn : ''),
      w: +(g.zr || 0),
      lvl: +st[2] || 1,
      k: +st[13] || 0,
      g: gk,
      it: found,
    });
    prof.hist = prof.hist.slice(0, 15);
    saveProf();
  }
  $('overT').textContent = reason === 'Victoria' ? '¡Victoria!' : reason;
  $('overT').style.color = reason === 'Victoria' || g.cat ? '#4ade80' : '#ff8a8f';
  $('overS').textContent =
    (g.pvt != null && g.pvt > 0) || CURM.pvp
      ? `${g.mpn ? g.mpn + ': ' : ''}${reason === 'Victoria' ? (g.ps.length < 2 ? '¡Aguantaste los 3 minutos!' : '¡Fuiste el último héroe en pie!') : 'Te eliminaron.'} Eliminaste a ${+(st && st[37]) || 0} héroes.`
      : `${g.mpn ? g.mpn + ': ' : ''}llegaron a la zona ${g.zr || 1} de ${ZN}.${g.win ? ' ¡Mapa completado!' : ''}${g.unl ? ' Se abrió: ' + g.unl + '.' : ''}${g.ach && g.ach.length ? ' 🏆 Logros nuevos: ' + g.ach.map((a) => a.t + ' (+' + a.g + ' oro)').join(', ') + '.' : ''} ${g.gk != null && g.gk < g.gr ? `Como no ganaron, te quedas con el 70 % del oro (${g.gk} de ${g.gr}; ${g.gr - g.gk} perdidos). Tus objetos, escamas, pieles y piedras se guardan completos.` : 'Te quedas con todo el oro y tus objetos ya están guardados.'} Los objetos repetidos se cambian por el 30 % de su precio en oro (si el nuevo es de mejor calidad, reemplaza al tuyo).`;
  {
    const fmt = (n) => Math.round(+n || 0).toLocaleString('es-MX'),
      me0 = g.pl[i >= 0 ? i : 0] || [],
      S0 = Array.isArray(me0[33]) ? me0[33] : [0, 0, 0, 0, 0, 0, 0],
      tot = S0[0] + S0[1] + S0[2],
      fc0 = (Array.isArray(me0[16]) ? me0[16] : []).map((c) => idec(+c || 0)).filter((d) => ITEMS[d.i]),
      gm = Array.isArray(me0[29]) ? me0[29] : [0, 0, 0, 0];
    const card = (l, v, c) => `<div class="rsc" style="--c:${c}"><b>${v}</b><span>${l}</span></div>`;
    const mats = [
      +me0[28] ? `<span class="rmat">🐉 ${+me0[28]} escamas</span>` : '',
      +me0[32] ? `<span class="rmat">❄ ${+me0[32]} pieles de hielo</span>` : '',
      ...GK.map((k2, j) => (+gm[j] ? `<span class="rmat">${gemSvg(k2, 16)} ${+gm[j]} ${GEMS[k2].n}</span>` : '')),
    ].join('');
    const items = fc0.length
      ? fc0
          .map((d) => {
            const it = ITEMS[d.i];
            return `<span class="ritem" title="${esc(it.n)}">${itemSvg(it, 30)}<small style="color:${d.q ? QC[d.q] : 'var(--ink)'}">${esc(it.n)}${d.q ? ' · ' + QN[d.q] : ''}</small></span>`;
          })
          .join('')
      : '<span class="empty">No conseguiste objetos esta vez.</span>';
    const mx = Math.max(
      1,
      ...g.pl.map((x) => {
        const a = Array.isArray(x[33]) ? x[33] : [0, 0, 0];
        return a[0] + a[1] + a[2];
      }),
    );
    $('res').innerHTML =
      `<h4 class="rh">Tu resumen</h4><div class="rsg">${card('Oro ganado', g.gk != null && g.gk < g.gr ? fmt(g.gk) + ` <small style="font-size:12px;color:#fca5a5">de ${fmt(g.gr)}</small>` : fmt(g.gk ?? me0[8]), '#ffd166') + card('Monstruos', fmt(me0[13]), '#ff5a5f') + card('Nivel', fmt(me0[2]), '#7c5cff') + card('Daño total', fmt(tot), '#e8ecff') + card('Daño físico', fmt(S0[0]), '#ff9f43') + card('Daño mágico', fmt(S0[1]), '#60a5fa') + card('Daño verdadero', fmt(S0[2]), '#e2e8f0') + card('Daño recibido', fmt(S0[3]), '#f43f5e') + card('Curación', fmt(S0[4]), '#4ade80') + card('Escudos', fmt(S0[5]), '#38bdf8') + card('Caídas', fmt(S0[6]), '#94a3b8')}</div>
  <h4 class="rh">Objetos obtenidos</h4><div class="ritems">${items}</div>${mats ? `<h4 class="rh">Materiales</h4><div class="ritems">${mats}</div>` : ''}
  ${
    g.ps.length > 1
      ? `<h4 class="rh">Equipo</h4><div class="rteam">${g.ps
          .map((p, k) => {
            const s2 = g.pl[k],
              a = Array.isArray(s2[33]) ? s2[33] : [0, 0, 0, 0, 0, 0, 0],
              dd = a[0] + a[1] + a[2];
            return `<div style="--c:${SLOTC[k]}"><b>${esc(String(g.nm[k]).slice(0, 16))}</b><span>${esc(ROLES[g.rl[k]]?.n || '')} · Nv ${+s2[2]} · ${+s2[13]} monstruos · ${fmt(dd)} daño · ${fmt(a[4])} curación · ${fmt(a[5])} escudos</span><i style="width:${Math.round((dd / mx) * 100)}%"></i></div>`;
          })
          .join('')}</div>`
      : ''
  }
  <p class="rnote">El daño de quemaduras, veneno y reflejo cuenta como verdadero. Soportes y magos hacen daño mágico; los demás roles, físico.</p>`;
  }
  $('over').style.display = 'grid';
  $('leave').style.display = 'none';
}
export function toMenu() {
  setMode('menu');
  setG(null);
  setL(null);
  me.mid = '';
  me.act = [];
  me.j = 0;
  if (H) {
    setH(null);
    setHostG(null);
  }
  ['team', 'wave', 'bottom', 'toast', 'potbar', 'gshop', 'svc'].forEach((i) => ($(i).style.display = 'none'));
  pintarPanel(null);
  cerrarCombinaciones();
  $('over').style.display = 'none';
  $('leave').style.display = 'none';
  $('menu').style.display = '';
  push(true);
  renderMenu();
  scrollTo(0, 0);
}
export function iniciarSalida() {
  $('back').onclick = toMenu;
  $('stay').onclick = () => {
    $('leave').style.display = 'none';
  };
  $('quit').onclick = () => {
    if (H && H.st === 'play') {
      endHost(0);
      finish(hostG, 'Misión terminada');
    } else finish(G, 'Abandonó la misión');
  };
}
