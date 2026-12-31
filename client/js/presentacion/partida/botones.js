import { H } from '../../dominio/partida/estado.js';
import { juntoAlHerrero } from '../../dominio/partida/torre.js';
import { $ } from '../comun/dom.js';
import { alternarCombinaciones } from '../hud/combinaciones/vista.js';
import { alternarBolsa } from '../hud/inventario/vista.js';
import { alternarTienda } from '../hud/tienda/vista.js';
import { abrirControles, alternarAuto } from '../menu/controles/vista.js';
import { abrirHerrero } from '../menu/herrero/vista.js';
import { musToggle } from '../sonido/musica.js';
import { drinkPot, pulsarHabilidad } from './acciones.js';
import { kbPt } from './controles.js';
import { G, L } from './estado.js';
import { usarHechizo } from './hechizos.js';

// Lo que hace cada botón de la partida, venga del ratón, del dedo o de su tecla.
export function alternarSalida() {
  if ($('over').style.display === 'grid') return;
  const l = $('leave');
  l.style.display = l.style.display === 'grid' ? 'none' : 'grid';
  $('leaveTxt').textContent = G.tu
    ? 'Estás en el tutorial. Puedes salir cuando quieras y repetirlo desde el menú.'
    : H
      ? 'Eres el anfitrión: si sales, la misión termina para todos. El juego sigue mientras este menú está abierto.'
      : 'El juego sigue mientras este menú está abierto. Si sales, te llevas el 70 % del oro y todos los objetos que ya recogiste.';
}
// Devuelve si estaba lo bastante cerca.
export function hablarConHerrero() {
  if (!G || !L || !juntoAlHerrero(G.sm, L)) return false;
  abrirHerrero();
  return true;
}
const BOTONERA = {
  gs: alternarTienda,
  gb: alternarBolsa,
  gk: alternarCombinaciones,
  gm: musToggle,
  ga: alternarAuto,
  gc: () => abrirControles(),
  gf: hablarConHerrero,
  gp: alternarSalida,
};
export function usarBotonera(donde) {
  const b = donde.closest('button');
  for (const [dato, hacer] of Object.entries(BOTONERA)) if (b && dato in b.dataset) return hacer();
}
// La barra de abajo: pociones, hechizos y habilidades (toda la casilla sirve, no solo el botón de subir).
export function usarBarra(donde) {
  const pocion = donde.closest('[data-dp]'),
    casilla = donde.closest('.ab');
  if (pocion) drinkPot(+pocion.dataset.dp);
  else if (casilla?.dataset.hechizo) usarHechizo(casilla.dataset.hechizo, kbPt());
  else if (casilla && L) pulsarHabilidad(casilla.id.slice(3), kbPt());
}
