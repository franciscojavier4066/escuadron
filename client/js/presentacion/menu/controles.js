import { prof, saveProf } from '../../datos/perfil-repositorio.js';
import { $ } from '../comun/dom.js';
import { toast } from '../comun/toast.js';
import { KEYS, kbMode } from '../partida/controles.js';
import { L } from '../partida/estado.js';
import { ofrecerTutorial } from '../tutorial/tutorial.js';

function cfgHtml() {
  const cur = prof && prof.ctl,
    opt = (v, t, d) =>
      `<button type="button" class="ach ${cur === v ? 'ok' : ''}" data-ctl="${v}" style="text-align:left;cursor:pointer;flex-direction:column;align-items:flex-start;gap:4px"><b>${cur === v ? '✔ ' : ''}${t}</b><small>${d}</small></button>`;
  return (
    `<p class="in">Elige cómo quieres controlar a tu héroe. Se guarda en tu perfil y lo puedes cambiar también dentro de la partida con el botón ⚙.</p><div class="achg">` +
    opt(
      'raton',
      'Ratón (estilo MOBA)',
      'Clic derecho: moverte · Clic izquierdo: ataque básico (kiteo: da clic derecho justo cuando sale el golpe para moverte sin esperar) · Q W E R: habilidades · D: destello hacia el cursor',
    ) +
    opt(
      'teclado',
      'Teclado (flechas)',
      'Flechas: moverte · Espacio: ataque básico (con flechas y Espacio presionados sigues caminando después de cada golpe) · Q W E R: habilidades · todo apunta solo al enemigo más cercano (sin usar el mouse) · D: destello hacia donde caminas',
    ) +
    `</div><p class="in" style="margin-top:10px">En los dos modos: 1 2 3 pociones · T tienda · I inventario · M música · F herrero · Esc menú.</p>`
  );
}
export function openCfg(first) {
  $('enc').querySelector('.ench b').textContent = first ? '¿Cómo quieres jugar?' : 'Controles';
  $('encTabs').innerHTML = '';
  $('encC').innerHTML =
    (first
      ? '<p class="in"><b>¡Bienvenido!</b> Antes de empezar elige tus controles. Si nunca has jugado un MOBA, te recomendamos <b>Teclado</b>.</p>'
      : '') + cfgHtml();
  $('encC').scrollTop = 0;
  $('enc').style.display = 'flex';
}
export function setCtl(v) {
  const first = $('enc').querySelector('.ench b').textContent === '¿Cómo quieres jugar?';
  prof.ctl = v === 'teclado' ? 'teclado' : 'raton';
  saveProf();
  if (first)
    setTimeout(() => {
      $('enc').style.display = 'none';
      ofrecerTutorial();
    }, 350);
  KEYS.clear();
  if (L) {
    L.mv = false;
    L.atk = false;
  }
  const n = $('ctln');
  if (n) n.textContent = kbMode() ? 'Teclado' : 'Ratón';
  $('encC').innerHTML = cfgHtml();
  toast(
    kbMode()
      ? 'Controles: teclado. Flechas para moverte, Espacio para atacar, D para el destello'
      : 'Controles: ratón. Clic derecho para moverte, clic izquierdo para atacar, D para el destello',
    3,
  );
}
