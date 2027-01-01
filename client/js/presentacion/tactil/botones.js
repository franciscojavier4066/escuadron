import { $ } from '../comun/dom.js';
import { elegirPasiva } from '../hud/eleccion/vista.js';
import { usarEspectador } from '../hud/espectador/vista.js';
import { responderBajar } from '../hud/bajar/vista.js';
import { responderSubir } from '../hud/subir/vista.js';
import { doAct } from '../partida/acciones.js';
import { usarBarra, usarBotonera } from '../partida/botones.js';
import { L } from '../partida/estado.js';

// Se atiende touchstart y no clic: con un dedo en la palanca, el navegador no convierte en clic el toque del otro.
let dedoAtaque = null;

function alTocar(id, hacer) {
  $(id).addEventListener(
    'touchstart',
    (e) => {
      e.preventDefault(); // que no llegue también como clic
      for (const t of e.changedTouches) hacer(t.target, t);
    },
    { passive: false },
  );
}
function atacar(t) {
  if (!L) return;
  dedoAtaque = t.identifier;
  L.atk = true;
  doAct('b');
}
export function soltarAtaque() {
  dedoAtaque = null;
  if (L) L.atk = false;
}
export function iniciarBotonesTactiles() {
  alTocar('abil', (donde, t) => (donde.closest('#atacar') ? atacar(t) : usarBarra(donde)));
  alTocar('potbar', usarBotonera);
  alTocar('svc', (donde) => {
    const b = donde.closest('[data-sv]');
    if (b) elegirPasiva(+b.dataset.sv);
  });
  alTocar('subir', responderSubir);
  alTocar('bajar', responderBajar);
  alTocar('espectador', usarEspectador);
  alTocar('team', usarEspectador);
  for (const fin of ['touchend', 'touchcancel'])
    addEventListener(fin, (e) => {
      if ([...e.changedTouches].some((t) => t.identifier === dedoAtaque)) soltarAtaque();
    });
}
