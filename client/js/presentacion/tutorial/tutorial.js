import { prof, saveProf } from '../../datos/perfil-repositorio.js';
import { me, myPeer, push, setHostG } from '../../datos/sala.js';
import { crearEntrenamiento } from '../../dominio/partida/entrenamiento.js';
import { setH } from '../../dominio/partida/estado.js';
import { snap } from '../../dominio/partida/resumen.js';
import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { toast } from '../comun/toast.js';
import { TITLE } from '../menu/titulo.js';
import { kbMode } from '../partida/controles.js';
import { G, idx } from '../partida/estado.js';
import { toMenu } from '../partida/terminar.js';
import { despertarAudio } from '../sonido/efectos.js';
import { alternarAyuda, ayudaDeMision, darPorSabido } from './ayuda.js';
import { cerrarOferta, pintarOferta, pintarPanel } from './vista.js';
import { faltaTutorial, vistaTutorial } from './viewmodel.js';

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
  ayuda: alternarAyuda,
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
let ofrecido = false; // una vez por visita, aunque la cierre sin contestar
export function ofrecerTutorial() {
  if (ofrecido || mode !== 'menu' || !faltaTutorial(prof)) return;
  ofrecido = true;
  pintarOferta(prof.tot.m > 0);
}
// Quien cierra la ventana de controles sin elegir también debe ver la oferta.
function alCerrarVentana() {
  setTimeout(() => {
    if (!TITLE && $('enc').style.display === 'none') ofrecerTutorial();
  }, 400);
}
export function actualizarTutorial() {
  if (!G || idx < 0) return;
  if (!G.tu) {
    pintarPanel(ayudaDeMision());
    return;
  }
  const st = G.pl[idx];
  const v = vistaTutorial({
    nivel: st[2],
    rangos: st[24] || [0, 0, 0, 0],
    tu: G.tu,
    teclado: kbMode(),
    heroe: me.rl,
    pociones: (st[25] || [])[0] | 0,
    tiendaAbierta: $('gshop').style.display === 'block',
  });
  pintarPanel(v);
  if (!v.fin) return;
  recordar('hecho');
  darPorSabido();
}
export function iniciarTutorial() {
  $('tutBtn').addEventListener('click', empezar);
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyH' && !e.repeat && !e.ctrlKey && !e.metaKey) alternarAyuda();
    if (e.code === 'Escape' && mode === 'menu') alCerrarVentana();
  });
  document.addEventListener('click', (e) => {
    if (e.target.id === 'encX' || e.target.id === 'enc') alCerrarVentana();
    const b = e.target.closest('[data-tuto-ac]');
    if (b) ACCIONES[b.dataset.tutoAc]();
  });
}
