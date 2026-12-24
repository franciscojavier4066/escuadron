import { me } from '../../datos/sala.js';
import { JCD, MAXLV } from '../../dominio/comun/constantes.js';
import { ENER } from '../../dominio/heroes/energia.js';
import { RKI, RKMAX, abDmg, rkCap, rkPts } from '../../dominio/heroes/habilidades.js';
import { DIF } from '../../dominio/mundos/dificultad.js';
import { CURM, ZH, ZN } from '../../dominio/mundos/mapa.js';
import { WORLDS } from '../../dominio/mundos/mundos.js';
import { ITEM } from '../../dominio/objetos/catalogo.js';
import { PAS } from '../../dominio/objetos/cofres.js';
import { POT } from '../../dominio/objetos/pociones.js';
import { SVE, SVP } from '../../dominio/partida/pasivas-catalogo.js';
import { TWN } from '../../dominio/partida/torre.js';
import { $, esc } from '../comun/dom.js';
import { SLOTC } from '../graficos/figuras.js';
import { PASI, STI, SVEI, SVI } from '../graficos/iconos.js';
import { itemSvg } from '../graficos/objetos-iconos.js';
import { renderBag } from './bolsa.js';
import { mostrarCombinaciones } from './combinaciones/vista.js';
import { svUi } from './pasivas.js';
import { renderGShop } from './tienda.js';
import { cdLocal } from '../partida/actualizar.js';
import { G, L, idx } from '../partida/estado.js';

function pvTxt() {
  const al = G.ps.filter((_, i) => !G.pl[i][6] && !G.pl[i][15]).length,
    st = G.pl[idx] || [],
    k = +st[37] || 0;
  if (G.ps.length < 2) return `Práctica de enfrentamiento: aguanta ${Math.max(0, 180 - (G.pvt | 0))} s · Cuidado con lo que cae`;
  return `Enfrentamiento · Quedan ${al} héroes · Eliminaste a ${k} · El último en pie gana`;
}
function twTxt(tw) {
  const [z, ty, a] = tw;
  const P = `Piso ${z + 1}/7 · ${TWN[ty] || ''}`;
  if (a < 0) return P + ': avanza para empezar';
  return (
    P +
    ': ' +
    [
      `quedan ${a} monstruos`,
      'derrota al Caballero que lleva la llave',
      `aguanta ${a} s`,
      `quedan ${a} obeliscos en pie`,
      'rompe uno: los falsos traen emboscada',
      `sepáralos, juntos se curan (quedan ${a})`,
      'derrótalo para que aparezca el herrero',
    ][ty]
  );
}
export let hudT = 0;
export function hud() {
  if (!G || idx < 0) return;
  const st = G.pl[idx];
  $('team').innerHTML = G.ps
    .map((_, i) => {
      const s = G.pl[i];
      return `<div class="tm ${s[6] ? 'dead' : ''}" style="--c:${SLOTC[i]}"><div class="n"><span>${esc(String(G.nm[i]).slice(0, 16))}</span><span>${s[15] ? 'Salió' : s[6] ? 'Caído ' + Math.min(100, s[7] * 4) + '%' : 'Nv ' + s[2]}</span></div><div class="hpb"><i style="width:${(s[0] / s[1]) * 100}%"></i></div></div>`;
    })
    .join('');
  {
    const zc = Math.min(ZN, Math.max(1, ZN - Math.floor(L.y / ZH)));
    $('wave').textContent = G.tu
      ? 'Tutorial'
      : CURM.pvp
        ? (G.df ? DIF[G.df].n + ' · ' : '') + pvTxt()
        : CURM.tower && G.tw && !G.wt
          ? (G.df ? DIF[G.df].n + ' · ' : '') + twTxt(G.tw)
          : (G.df ? DIF[G.df].n + ' · ' : '') +
            (CURM.ice ? 'Ríos helados: destello (8 s) · ' : '') +
            (CURM.tower ? 'Piso 7/7 · ' : `Zona ${zc}/${ZN} · `) +
            (G.wt && G.sm ? '¡Victoria! Habla con el herrero (F) y luego suban a la nave' : '') +
            (G.wt && G.sm
              ? ''
              : G.wt
                ? G.pt
                  ? '¡Victoria! Suban a la nave… o entren TODOS al portal de la Catacumba'
                  : '¡Victoria! Suban a la nave'
                : G.zp && G.zp[0] < G.zp[1]
                  ? `Explora la zona: ${G.zp[0]}/${G.zp[1]} grupos encontrados para que aparezca ${(G.gz || 0) < ZN - 1 ? 'el subjefe' : 'el último enemigo'}`
                  : (G.gz || 0) < ZN - 1
                    ? `Derrota al subjefe ${(G.gz || 0) + 1} para abrir el paso`
                    : G.cat
                      ? 'Encuentra y derrota al Dragón'
                      : WORLDS[G.wd | 0]?.maps?.[G.mp | 0]?.boss
                        ? 'Encuentra y derrota al Jefe'
                        : 'Derrota al Acechador alfa');
  }
  $('lvl').textContent = 'Nv ' + st[2];
  $('xpb').style.width = st[3] + '%';
  $('xpt').textContent = st[2] >= MAXLV ? 'Máximo' : st[3] + ' %';
  $('hpb').style.width = (st[0] / st[1]) * 100 + '%';
  $('shb').style.width = Math.min(100, (st[4] / st[1]) * 100) + '%';
  $('hpt').textContent = st[0] + ' / ' + st[1] + (st[4] ? ' +' + st[4] : '');
  if (st[22]) {
    $('enb').style.width = Math.min(100, (st[21] / st[22]) * 100) + '%';
    $('ent').textContent = st[21] + ' / ' + st[22];
  } else {
    $('enb').style.width = '0';
    $('ent').textContent = 'usa vida';
  }
  {
    const pt = st[25] || [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const n = $('potn' + i);
      if (n) {
        n.textContent = pt[i];
        n.parentNode.classList.toggle('zero', !pt[i] || st[2] < POT[i].lv);
      }
    }
    {
      const fx = st[27] || [],
        v = [fx[0] / 4, fx[4] ? 1 : 0, fx[1] / 12];
      for (let i = 0; i < 3; i++) {
        const f = $('pf' + i);
        if (f) f.style.height = Math.min(100, (v[i] || 0) * 100) + '%';
      }
    }
    renderGShop();
    renderBag();
  }
  for (const k of ['q', 'w', 'e', 'r']) {
    const el = $('ab_' + k),
      c = L.cds[k],
      full = cdLocal(k);
    const rk = st[24] || [0, 0, 0, 0],
      r = rk[RKI[k]];
    {
      const dv = abDmg(me.rl, k, (st[26] || 0) + ((st[34] || [])[2] || 0), st[2], r || 1),
        de = $('dm_' + k);
      if (de) de.textContent = dv ? 'Daño ' + dv : '';
    }
    el.classList.toggle('lock', !r || (st[21] ?? 1e9) < ENER[me.rl].c[k]);
    el.classList.toggle('can', rkPts(st[2], rk) > 0 && r < rkCap(st[2], k));
    el.querySelector('.rk').innerHTML = Array.from({ length: RKMAX[k] }, (_, j) => `<i class="${j < r ? 'on' : ''}"></i>`).join(
      '',
    );
    el.classList.toggle('noen', (st[21] ?? 1e9) < ENER[me.rl].c[k]);
    el.querySelector('.cd').style.height = (c > 0 ? Math.min(100, (c / full) * 100) : 0) + '%';
    el.querySelector('.t').textContent = !r ? (k === 'r' && st[2] < 6 ? 'Nv 6' : '') : c > 0 ? Math.ceil(c) : '';
  }
  {
    const el = $('ab_j'),
      c = L.jcd,
      full = (CURM.ice ? 8 : JCD) * (1 - st[19] / 100);
    el.querySelector('.cd').style.height = (c > 0 ? (c / full) * 100 : 0) + '%';
    el.querySelector('.t').textContent = c > 0 ? Math.ceil(c) : '';
  }
  {
    const sh =
      (() => {
        const fx = st[27] || [];
        return (
          (fx[2] > 0
            ? `<span style="color:#a3e635;border-color:#84cc16">☠ Veneno ×${fx[3]} −${fx[8]} %/s · ${Math.ceil(fx[2])} s</span>`
            : '') +
          (fx[5] > 0
            ? `<span style="color:#fdba74;border-color:#f97316">🔥 Fuego −${fx[9]} %/s · ${Math.ceil(fx[5])} s</span>`
            : '') +
          (fx[6] > 0
            ? `<span style="color:#bae6fd;border-color:#38bdf8">❄ ${fx[7] ? '¡Congelado!' : 'Helado'} −${fx[10]} %/s · ${Math.ceil(fx[6])} s</span>`
            : '') +
          (fx[0] > 0 ? `<span style="color:#4ade80;border-color:#4ade80">Poción de vida ${Math.ceil(fx[0])} s</span>` : '') +
          (fx[1] > 0 ? `<span style="color:#ff6b6b;border-color:#ff6b6b">Furia ${Math.ceil(fx[1])} s</span>` : '')
        );
      })() +
      '<div class="itr">' +
      (() => {
        const sv = st[38];
        if (!sv) return '';
        const lv = Object.fromEntries(sv[0]),
          ev = sv[1] || [],
          used = new Set();
        let n = 0,
          o = '';
        for (const e of ev) {
          const E0 = SVE[e];
          used.add(E0.a);
          used.add(E0.b);
          n += 2;
          o += `<b class="svs evo" style="--ic:${E0.c}" title="★ ${E0.n}: ${E0.d}">${SVEI[e]}<i>★</i></b>`;
        }
        for (const [i, l] of sv[0]) {
          if (used.has(i)) continue;
          n++;
          o += `<b class="svs" style="--ic:${SVP[i].c}" title="${SVP[i].n} nivel ${l}: ${SVP[i].d}">${SVI[i]}<i>${'I'.repeat(l)}</i></b>`;
        }
        for (; n < 4; n++) o += '<b class="svs emp" title="Espacio libre para una pasiva: recoge un ?">?</b>';
        return '<span class="svg">' + o + '</span>';
      })() +
      (st[20] || [])
        .map((n, k) =>
          n && PAS[k]
            ? `<b class="pai" style="--ic:${PAS[k][2]}" title="${PAS[k][0]}: ${PAS[k][1]}${n > 1 ? ' (×' + n + ')' : ''} · bonificación de tesoro">${PASI[k]}${n > 1 ? `<i>×${n}</i>` : ''}</b>`
            : '',
        )
        .join('') +
      me.lo
        .map((id) => {
          const it = ITEM[id];
          if (!it) return '';
          const off = st[2] < it.lv;
          return `<b class="iti ${off ? 'off' : ''}" style="--ic:${it.col}" title="${it.n} · ${off ? 'se activa en nivel ' + it.lv : 'activo'}">${itemSvg(it, 30)}${off ? `<i>${it.lv}</i>` : ''}</b>`;
        })
        .join('') +
      '</div>';
    if (sh !== $('stats')._h) {
      $('stats')._h = sh;
      $('stats').innerHTML = sh;
    }
    svUi(st);
    mostrarCombinaciones(st);
    const sc = $('stc');
    if (sc) {
      const ch = [
        ['oro', 'Oro de la misión', st[8], '#ffd166'],
        ['cri', 'Crítico', st[9] + '%', '#ff7a59'],
        ['arm', 'Armadura', st[10], '#cbd5e1'],
        ['res', 'Resistencia mágica', st[11], '#a78bfa'],
      ]
        .map(([k, n, v, c]) => `<b title="${n}: ${v}" style="--c:${c}">${STI[k]}<span>${v}</span></b>`)
        .join('');
      if (ch !== sc._h) {
        sc._h = ch;
        sc.innerHTML = ch;
      }
    }
  }
}
export function setHudT(v) {
  return (hudT = v);
}
