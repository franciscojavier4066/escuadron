import { prof, saveProf } from '../../datos/perfil-repositorio.js';
import { me, myPeer, push, setHostG } from '../../datos/sala.js';
import { crearEntrenamiento } from '../../dominio/partida/entrenamiento.js';
import { setH } from '../../dominio/partida/estado.js';
import { snap } from '../../dominio/partida/resumen.js';
import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { toast } from '../comun/toast.js';
import { kbMode } from '../partida/controles.js';
import { G, idx } from '../partida/estado.js';
import { toMenu } from '../partida/terminar.js';
import { despertarAudio } from '../sonido/efectos.js';
import { cerrarOferta, pintarOferta, pintarPanel } from './vista.js';
import { esNuevo, vistaPuntos, vistaTutorial } from './viewmodel.js';

// prof.tut: 'hecho' al completarlo, 'no' si prefirió saltarlo.
function recordar(v) {
  if (prof.tut === v || prof.tut === 'hecho') return;
  prof.tut = v;
  saveProf();
}
function empezar() {
  if (mode !== 'menu') return;
  despertarAudio();
  toast('', 0); // que un aviso del menú no tape el primer paso
  me.rdy = 0;
  setH(crearEntrenamiento({ peer: myPeer, s: me }));
  setHostG(snap());
  push(true);
}
const ACCIONES = {
  empezar() {
    cerrarOferta();
    empezar();
  },
  despues() {
    recordar('no');
    cerrarOferta();
  },
  omitir() {
    recordar('no');
    toMenu();
  },
  terminar: toMenu,
  repetir() {
    toMenu();
    empezar();
  },
};
export function ofrecerTutorial() {
  if (mode === 'menu' && esNuevo(prof)) pintarOferta();
}
export function actualizarTutorial() {
  if (!G || idx < 0) return;
  const st = G.pl[idx],
    datos = { nivel: st[2], rangos: st[24] || [0, 0, 0, 0] };
  if (!G.tu) {
    pintarPanel(st[6] || G.st !== 'play' ? null : vistaPuntos({ ...datos, segundos: G.ht2 }));
    return;
  }
  const v = vistaTutorial({
    ...datos,
    tu: G.tu,
    teclado: kbMode(),
    heroe: me.rl,
    pociones: (st[25] || [])[0] | 0,
    tiendaAbierta: $('gshop').style.display === 'block',
  });
  pintarPanel(v);
  if (v.fin) recordar('hecho');
}
export function iniciarTutorial() {
  $('tutBtn').addEventListener('click', empezar);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tuto-ac]');
    if (b) ACCIONES[b.dataset.tutoAc]();
  });
}
