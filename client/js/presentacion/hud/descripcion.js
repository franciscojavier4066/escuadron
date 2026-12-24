import { me } from '../../datos/sala.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { kbMode } from '../partida/controles.js';
import { G } from '../partida/estado.js';
import { costTxt } from '../textos.js';

let abTipK = '';
function abTip(e) {
  const tip = $('abTip');
  if (!tip) return;
  let el = null;
  if ((G && mode === 'game') || G) {
    const ab = $('abil');
    if (ab && ab.offsetParent)
      for (const c of ab.querySelectorAll('.ab')) {
        const r = c.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
          el = c;
          break;
        }
      }
  }
  if (!el) {
    if (abTipK) {
      abTipK = '';
      tip.style.display = 'none';
    }
    return;
  }
  if (abTipK === el.id + '|' + me.rl && tip.style.display === 'block') return;
  abTipK = el.id + '|' + me.rl;
  const k = el.id.replace('ab_', '');
  const R = ROLES[me.rl];
  let h;
  if (k === 'j')
    h =
      '<b>Destello</b><small>D</small><p>Te lanzas en línea recta ' +
      (kbMode() ? 'hacia donde caminas.' : 'hacia el cursor.') +
      ' Mientras dura esquivas golpes y proyectiles.</p>';
  else {
    const a = R.ab[k];
    if (!a) return;
    const dm = ($('dm_' + k) || {}).textContent || '';
    h = `<b>${a[0]}</b><small>${k.toUpperCase()} · recarga ${a[1]} s · ${costTxt(me.rl, k)}${k === 'r' ? ' · desde nivel 6' : ''}</small><p>${a[2]}</p>${dm ? `<small class="td">${dm}</small>` : ''}`;
  }
  tip.innerHTML = h;
  tip.style.display = 'block';
  const r = el.getBoundingClientRect(),
    w = tip.offsetWidth;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  tip.style.top = r.top - tip.offsetHeight - 10 + 'px';
}
export function iniciarDescripcion() {
  document.addEventListener('mousemove', abTip, { passive: true });
}
