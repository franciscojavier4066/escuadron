import { esc, pintarSiCambia } from '../../comun/dom.js';
import { G } from '../../partida/estado.js';
import { crearRegistroVM } from './viewmodel.js';

// Registro de la partida: los mensajes que conviene poder leer aunque hayan pasado (robo de vida, espinas, gólem, meteorito).
const vm = crearRegistroVM();
const ahora = () => performance.now() / 1000;
let partida = null;

const lineaHtml = (a) => `<p class="${a.clase}${a.yendose ? ' fin' : ''}"><b>[${esc(a.titulo)}]</b> ${esc(a.texto)}</p>`;

export const anotar = (aviso) => vm.agregar(aviso, ahora());
export function pintarRegistro() {
  if (partida !== G.mid) {
    partida = G.mid;
    vm.limpiar();
  }
  pintarSiCambia('registro', vm.estado(ahora()).map(lineaHtml).join(''));
}
