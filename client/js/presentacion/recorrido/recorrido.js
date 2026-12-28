import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { irA } from '../menu/pestanas/vista.js';
import { tactil } from '../comun/tactil.js';
import { MENU, PARTIDA } from './paradas.js';
import { paraDedo } from './paradas-tactil.js';
import { acomodarRecorrido, cerrarVistaRecorrido, pintarParada } from './vista.js';
import { vistaParada } from './viewmodel.js';

// Recorrido abierto: { paradas, i, modo, suelta, siguiente, alCerrar }
let r = null;
export const recorridoAbierto = () => !!r;
const segunPantalla = (paradas) => (tactil() ? paraDedo(paradas) : paradas);

function pintar() {
  if (r.modo === 'menu') irA(r.paradas[r.i].pestana);
  pintarParada(vistaParada(r.paradas, r.i, r));
}
function mover(d) {
  r.i = Math.max(0, Math.min(r.paradas.length - 1, r.i + d));
  pintar();
}
export function cerrarRecorrido() {
  if (!r) return;
  const { alCerrar, modo, suelta } = r;
  r = null;
  cerrarVistaRecorrido();
  if (modo === 'menu' && !suelta) irA('jugar'); // la guía termina donde se empieza a jugar
  alCerrar?.();
}
// siguiente: botón que lleva del menú a la pantalla de partida { id, texto, hacer }
export function recorrerMenu(siguiente) {
  r = { paradas: segunPantalla(MENU), i: 0, modo: 'menu', siguiente: { ...siguiente, principal: true } };
  pintar();
}
export function recorrerPartida(alCerrar) {
  r = { paradas: segunPantalla(PARTIDA), i: 0, modo: 'game', alCerrar };
  pintar();
}
function explicar(id) {
  const paradas = segunPantalla(MENU);
  r = { paradas, i: paradas.findIndex((p) => p.id === id), modo: 'menu', suelta: true };
  pintar();
}
const ACCIONES = {
  sigue: () => mover(1),
  antes: () => mover(-1),
  cerrar: cerrarRecorrido,
};
function alTeclear(e) {
  if (!r) return;
  // Mientras está abierto, las teclas son del recorrido y no del juego.
  e.stopImmediatePropagation();
  const avanza = ['ArrowRight', 'Enter', 'Space'].includes(e.code);
  if (e.code !== 'Tab') e.preventDefault();
  if (e.code === 'Escape') cerrarRecorrido();
  else if (e.code === 'ArrowLeft') mover(-1);
  else if (avanza && !e.repeat) document.querySelector('#recTarjeta .pri')?.click();
}
export function iniciarRecorrido() {
  addEventListener('keydown', alTeclear, true);
  $('rec').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rec]');
    if (!b || !r) return;
    if (r.siguiente?.id === b.dataset.rec) {
      const { hacer } = r.siguiente;
      cerrarRecorrido();
      hacer();
    } else ACCIONES[b.dataset.rec]();
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-que]');
    if (b) explicar(b.dataset.que);
  });
  addEventListener('scroll', acomodarRecorrido, { passive: true });
  addEventListener('resize', acomodarRecorrido);
  // Si la pantalla cambia (empieza o termina una partida) o se vuelve a pintar, se ajusta o se cierra.
  setInterval(() => {
    if (!r) return;
    if (mode !== r.modo) cerrarRecorrido();
    else acomodarRecorrido();
  }, 250);
}
