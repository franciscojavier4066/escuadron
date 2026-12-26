import { me } from '../../datos/sala.js';
import { cdLocal } from '../partida/actualizar.js';
import { G, L, idx } from '../partida/estado.js';
import { vistaBarra } from './barra/viewmodel.js';
import { pintarBarra } from './barra/vista.js';
import { mostrarCombinaciones } from './combinaciones/vista.js';
import { pintarEleccion } from './eleccion/vista.js';
import { pintarBolsa } from './inventario/vista.js';
import { pintarRegistro } from './registro/vista.js';
import { pintarTiendaPartida } from './tienda/vista.js';

const CADA = 0.1; // segundos entre un repintado y otro
let espera = 0;

// Repinta lo que rodea al mapa. Devuelve true las veces que le tocó pintar.
export function actualizarHud(dt) {
  espera += dt;
  if (espera <= CADA) return false;
  espera = 0;
  if (!G || idx < 0) return true;
  pintarBarra(vistaBarra({ G, idx, heroe: L, yo: me, recarga: cdLocal }));
  pintarTiendaPartida();
  pintarBolsa();
  pintarEleccion();
  pintarRegistro();
  mostrarCombinaciones(G.pl[idx]);
  return true;
}
