import { prof, saveProf } from '../../datos/perfil-repositorio.js';
import { hostG, me, myPeer, push, rcode, setHostG, syncMe } from '../../datos/sala.js';
import { CURM, ZN } from '../../dominio/mundos/mapa.js';
import { proximoMapa } from '../../dominio/mundos/progreso.js';
import { endHost } from '../../dominio/partida/crear.js';
import { H, setH } from '../../dominio/partida/estado.js';
import { cobrarMision } from '../../dominio/perfil/recompensas.js';
import { sigueEnEscuadron } from '../../dominio/sala/escuadron.js';
import { $ } from '../comun/dom.js';
import { setMode } from '../comun/modo.js';
import { ocultarDescripcion } from '../hud/descripcion/vista.js';
import { cerrarEspectador } from '../hud/espectador/vista.js';
import { cerrarPaneles } from '../hud/paneles.js';
import { materialesGastados, oroGastado } from '../menu/herrero/vista.js';
import { celebrarSubida } from '../menu/subida/vista.js';
import { irA } from '../menu/pestanas/vista.js';
import { pintarMenu } from '../menu/menu.js';
import { vistaResumen } from '../resumen/viewmodel.js';
import { mostrarResumen } from '../resumen/vista.js';
import { pintarPanel } from '../tutorial/vista.js';
import { usarBotonera } from './botones.js';
import { G, done, setG, setL } from './estado.js';

const ABANDONO = 'Abandonó la misión';
let subioDesde = null; // nivel de jugador que tenía antes de subir: se celebra al volver al menú

function cobrar(g, st, resultado) {
  const cobro = cobrarMision(prof, {
    g,
    st,
    resultado,
    heroe: me.rl,
    gastados: materialesGastados(g.mid),
    oroGastado: oroGastado(g.mid),
    ahora: Date.now(),
    fecha: new Date().toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }),
  });
  if (resultado === 'Victoria' || g.cat) me.wm = proximoMapa(prof, g.wd | 0, g.mp | 0); // propone el siguiente mapa
  if (cobro.jugador.subio) subioDesde ??= cobro.jugador.nivel - cobro.jugador.subio;
  saveProf();
  syncMe(); // la siguiente misión empieza con el equipo como quedó
  return cobro;
}
export function finish(g, resultado) {
  if (!g || done.has(me.mid)) return;
  done.add(me.mid);
  if (g.tu) {
    toMenu(); // la práctica no da oro, objetos ni historial
    return;
  }
  // Sigue en el escuadrón desde ya, para que la sala no se vacíe mientras cada quien ve su resumen.
  me.rdy = sigueEnEscuadron({ abandono: resultado === ABANDONO, codigo: rcode, pilotos: g.ps.length }) ? 1 : 0;
  push(true);
  const yo = g.ps.indexOf(myPeer),
    cobro = g.pl[yo] ? cobrar(g, g.pl[yo], resultado) : null;
  mostrarResumen(vistaResumen({ g, yo, resultado, cobro, pvp: !!CURM.pvp, zonas: ZN, enSala: !!rcode }));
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
  ['team', 'wave', 'defensa', 'ficha', 'bottom', 'toast', 'potbar', 'svc', 'registro', 'palanca', 'girar'].forEach(
    (i) => ($(i).style.display = 'none'),
  );
  pintarPanel(null);
  cerrarPaneles();
  ocultarDescripcion(); // si el ratón quedó sobre una habilidad, su texto taparía el menú
  cerrarEspectador();
  $('over').style.display = 'none';
  $('leave').style.display = 'none';
  $('menu').style.display = '';
  push(true);
  pintarMenu();
  irA('jugar');
  scrollTo(0, 0);
  if (subioDesde != null) celebrarSubida(subioDesde);
  subioDesde = null;
}
export function iniciarSalida() {
  $('back').onclick = toMenu;
  $('stay').onclick = () => {
    $('leave').style.display = 'none';
  };
  $('masOpciones').onclick = (e) => {
    $('leave').style.display = 'none';
    usarBotonera(e.target);
  };
  $('quit').onclick = () => {
    if (H && H.st === 'play') {
      endHost(0);
      finish(hostG, 'Misión terminada');
    } else finish(G, ABANDONO);
  };
}
