import { rnd } from '../../dominio/comun/util.js';
import { SVE, SVP } from '../../dominio/partida/pasivas-catalogo.js';
import { $ } from '../comun/dom.js';
import { toast } from '../comun/toast.js';
import { bolt, pxb } from '../efectos/crear.js';
import { PAL } from '../efectos/paletas.js';
import { SVI } from '../graficos/iconos.js';
import { pushAct } from '../partida/acciones.js';
import { FX, G, idx, setShake } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';

let SVW = '',
  SVLAST = null;
export let SVO = null;
export function svEvents() {
  const ev = G.sev || [];
  const top = ev.reduce((a, e) => Math.max(a, e[0]), 0);
  if (SVLAST == null || G.mid !== svEvents.mid) {
    svEvents.mid = G.mid;
    SVLAST = top;
    return;
  }
  for (const e of ev) {
    if (e[0] <= SVLAST) continue;
    const [, k, x, y, a, b] = e;
    if (k === 'b') {
      bolt(x + rnd(-30, 30), y - 260, x, y, '#fde047', 0.25);
    } else if (k === 'g') {
      bolt(x + rnd(-30, 30), y - 280, x, y, '#7dd3fc', 0.3);
      pxb(x, y, PAL.ice, 12, 160, 0.5, { dr: 2 });
    } else if (k === 'h') {
      pxb(x, y, a === 1 ? PAL.ice : a === 3 ? PAL.nature : PAL.fire, 10, 150, 0.4, { dr: 2 });
    } else if (k === 'p') {
      const P0 = SVP[b];
      if (a === idx && P0) {
        toast(`✦ ${P0.n}`, 1.4);
        sfx('pick');
      }
      FX.push({ k: 'wave', x, y, r: 90, t: 0.4, m: 0.4, pi: a, pal: PAL.gold });
    } else if (k === 'hd') {
      toast('⚠ ¡Emboscada! Viene una horda', 2.2);
      sfx('hit');
      setShake(0.35);
      FX.push({ k: 'flash', c: '#ff3b5c', t: 0.5, m: 0.5 });
    } else if (k === 'hs') {
      setShake(0.5);
      FX.push({ k: 'wave', x, y, r: 600, t: 0.8, m: 0.8, pal: PAL.blood });
      toast(`¡${a} enemigos te rodean!`, 1.8);
    } else if (k === 'e') {
      const E0 = SVE[b];
      if (a === idx && E0) {
        toast(`★ ¡Evolución! ${E0.n}`, 2.6);
        sfx('lvl');
      }
      FX.push(
        { k: 'wave', x, y, r: 260, t: 0.7, m: 0.7, pi: a, pal: PAL.gold },
        { k: 'aura', x, y, r: 40, t: 1.5, m: 1.5, pi: a, pal: PAL.gold },
      );
      setShake(0.2);
    }
  }
  SVLAST = Math.max(SVLAST, top);
}
export function svChoose(n) {
  if (!SVO || (!SVO[n] && SVO[n] !== 0)) return;
  SVW = JSON.stringify(SVO);
  pushAct('v' + n);
  $('svc').style.display = 'none';
  SVO = null;
  sfx('ab');
}
export function svUi(st) {
  const sv = st && st[38],
    el = $('svc');
  if (!el) return;
  const of = sv && Array.isArray(sv[2]) ? sv[2] : null;
  if (!of || JSON.stringify(of) === SVW) {
    if (!of) SVW = '';
    SVO = null;
    el.style.display = 'none';
    return;
  }
  SVO = of;
  const lv = Object.fromEntries(sv[0]);
  const h =
    `<div class="svh">✦ Elige una pasiva <b>${Math.ceil(sv[3])} s</b><small>Mientras eliges recibes 50 % menos daño · teclas 1 2 3</small></div><div class="svr">` +
    of
      .map((i, n) => {
        const P0 = SVP[i],
          l = lv[i] | 0;
        return `<button type="button" class="svk" data-sv="${n}" style="--c:${P0.c}"><kbd>${n + 1}</kbd>${SVI[i]}<b>${P0.n}</b><small class="svl">${l ? 'Nivel ' + (l + 1) : 'Nueva'}</small><small>${P0.d}</small></button>`;
      })
      .join('') +
    '</div>';
  if (el._h !== h) {
    el._h = h;
    el.innerHTML = h;
  }
  el.style.display = 'block';
}
