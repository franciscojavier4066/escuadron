import { me } from '../../datos/sala.js';
import { tactil } from '../comun/tactil.js';
import { cdLocal } from '../partida/actualizar.js';
import { G, L, idx } from '../partida/estado.js';
import { vistaBarra } from './barra/viewmodel.js';
import { pintarBarra } from './barra/vista.js';
import { mostrarCombinaciones } from './combinaciones/vista.js';
import { avisarDesgaste } from './desgaste/avisos.js';
import { pintarEleccion } from './eleccion/vista.js';
import { pintarEncargo } from './encargo/vista.js';
import { pintarEspectador } from './espectador/vista.js';
import { avisarFrancotirador } from './francotirador/avisos.js';
import { pintarBolsa } from './inventario/vista.js';
import { pintarRegistro } from './registro/vista.js';
import { pintarReloj } from './reloj/vista.js';
import { pintarBajar } from './bajar/vista.js';
import { pintarSubir } from './subir/vista.js';
import { pintarTiendaPartida } from './tienda/vista.js';
import { oroGastado } from '../menu/herrero/vista.js';
import { pintarDefensa } from './vigilia/vista.js';

const CADA = 0.1; // segundos entre un repintado y otro
let espera = 0;

// Repinta lo que rodea al mapa. Devuelve true las veces que le tocó pintar.
export function actualizarHud(dt) {
  espera += dt;
  if (espera <= CADA) return false;
  espera = 0;
  if (!G || idx < 0) return true;
  const barra = vistaBarra({ G, idx, heroe: L, yo: me, recarga: cdLocal, oroGastado: oroGastado(G.mid), tactil: tactil() });
  pintarBarra(barra);
  pintarEspectador(); // después de la barra: marca la tarjeta del que sigues
  pintarReloj(G);
  pintarDefensa(G);
  pintarTiendaPartida();
  pintarBolsa();
  pintarEleccion();
  pintarSubir();
  pintarBajar();
  avisarFrancotirador();
  pintarRegistro();
  pintarEncargo();
  avisarDesgaste(barra.objetos); // después: al empezar otra misión el registro se vacía
  mostrarCombinaciones(G.pl[idx]);
  return true;
}
