import { me } from '../../../datos/sala.js';
import { $ } from '../../comun/dom.js';
import { LUGARES } from '../../../dominio/hechizos/catalogo.js';
import { iconoHabilidad } from '../../graficos/habilidades/index.js';
import { iconoHechizo } from '../../graficos/hechizos-iconos.js';
import { kbMode } from '../../partida/controles.js';
import { G, L } from '../../partida/estado.js';
import { descripcionHabilidad } from './viewmodel.js';

const MARGEN = 8;
const ALTO_SUBIR = 38;
let mostrada = '';

function habilidadBajo({ clientX: x, clientY: y, target }) {
  const barra = $('abil');
  if (!G || !barra.offsetParent || target.closest?.('#enc')) return null; // con una ventana encima no se explica nada
  return [...barra.querySelectorAll('.ab')].find((el) => {
    const r = el.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  });
}
export function ocultarDescripcion() {
  if (mostrada) $('abTip').style.display = 'none';
  mostrada = '';
}
function alMover(e) {
  const el = habilidadBajo(e);
  if (!el) return ocultarDescripcion();
  const clave = el.id + '|' + me.rl;
  if (clave === mostrada) return;
  mostrada = clave;
  const k = el.id.replace('ab_', ''),
    hechizo = L.hech[LUGARES.indexOf(k)],
    s = descripcionHabilidad({ heroe: me.rl, k, hechizo, teclado: kbMode(), dano: $('dm_' + k)?.textContent }),
    tip = $('abTip');
  tip.innerHTML = `${hechizo === '' ? '' : `<i>${hechizo ? iconoHechizo(hechizo) : iconoHabilidad(me.rl, k)}</i>`}<b>${s.titulo}</b><small>${s.nota}</small><p>${s.texto}</p>${s.dano ? `<small class="td">${s.dano}</small>` : ''}`;
  tip.style.display = 'block';
  const r = el.getBoundingClientRect(),
    alto = el.querySelector('.up')?.offsetParent ? ALTO_SUBIR : 0, // no tapar el botón de subir
    w = tip.offsetWidth;
  tip.style.left = Math.max(MARGEN, Math.min(innerWidth - w - MARGEN, r.left + r.width / 2 - w / 2)) + 'px';
  tip.style.top = r.top - alto - tip.offsetHeight - 10 + 'px';
}
export function iniciarDescripcion() {
  document.addEventListener('mousemove', alMover, { passive: true });
}
