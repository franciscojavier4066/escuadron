import { prof, saveProf } from '../../datos/perfil-repositorio.js';
import { me, myPeer, push, setHostG } from '../../datos/sala.js';
import { PASOS } from '../../dominio/entrenamiento/pasos.js';
import { crearEntrenamiento } from '../../dominio/partida/entrenamiento.js';
import { setH } from '../../dominio/partida/estado.js';
import { snap } from '../../dominio/partida/resumen.js';
import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { tactil } from '../comun/tactil.js';
import { toast } from '../comun/toast.js';
import { TITLE } from '../menu/titulo.js';
import { autoActivo, habilidadesAuto } from '../partida/automatico.js';
import { kbMode } from '../partida/controles.js';
import { G, idx } from '../partida/estado.js';
import { toMenu } from '../partida/terminar.js';
import { despertarAudio } from '../sonido/efectos.js';
import { recorrerMenu, recorrerPartida, recorridoAbierto } from '../recorrido/recorrido.js';
import { alternarAyuda, ayudaDeMision, darPorSabido } from './ayuda.js';
import { cerrarOferta, pintarOferta, pintarPanel } from './vista.js';
import { faltaTutorial, vistaTutorial } from './viewmodel.js';

const FIN = PASOS.length - 1;
// prof.tut: 'hecho' al completarlo, 'no' si prefirió saltarlo.
function recordar(v) {
  if (prof.tut === v || prof.tut === 'hecho') return;
  prof.tut = v;
  saveProf();
}
let soloGuia = false; // práctica abierta desde la guía, solo para mirar la pantalla
function empezar() {
  abrirPractica(0);
}
function abrirPractica(paso) {
  if (mode !== 'menu') return;
  soloGuia = paso === FIN;
  despertarAudio();
  toast('', 0); // que un aviso del menú no tape el primer paso
  me.rdy = 0;
  setH(crearEntrenamiento({ peer: myPeer, s: me }, paso));
  setHostG(snap());
  push(true);
}
const guiaDelMenu = () => recorrerMenu({ id: 'partida', texto: 'Ver la pantalla de partida', hacer: () => abrirPractica(FIN) });
const ACCIONES = {
  barra: () => recorrerPartida(),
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
  terminar() {
    toMenu();
    if (prof.guia) return;
    prof.guia = 1; // la primera vez, el tutorial sigue con la guía del menú
    saveProf();
    guiaDelMenu();
  },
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
  if (recorridoAbierto()) {
    pintarPanel(null);
    return;
  }
  if (soloGuia) {
    recorrerPartida(toMenu);
    return;
  }
  const st = G.pl[idx];
  const v = vistaTutorial({
    nivel: st[2],
    rangos: st[24] || [0, 0, 0, 0],
    tu: G.tu,
    teclado: kbMode(),
    tactil: tactil(),
    auto: autoActivo(),
    autoh: habilidadesAuto(),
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
  $('recBtn').addEventListener('click', guiaDelMenu);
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
