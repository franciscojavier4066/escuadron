import { iniciarAvisoObjeto } from './aviso-objeto/vista.js';
import { iniciarAvisoPiedra } from './aviso-piedra/vista.js';
import { iniciarControles } from './controles/vista.js';
import { iniciarEnciclopedia } from './enciclopedia/vista.js';
import { iniciarEncargos } from './encargos/vista.js';
import { iniciarEquipo, pintarEquipo } from './equipo/vista.js';
import { iniciarEscuadron, pintarEscuadron } from './escuadron/vista.js';
import { iniciarForja, pintarForja } from './forja/vista.js';
import { iniciarHeroe, pintarHeroe, pintarNombre } from './heroe/vista.js';
import { iniciarHechizos, pintarHechizos } from './hechizos/vista.js';
import { iniciarHerrero } from './herrero/vista.js';
import { pintarHistorial } from './historial/vista.js';
import { iniciarInventario, pintarInventario } from './inventario/vista.js';
import { iniciarLogros } from './logros/vista.js';
import { iniciarMascotas, pintarMascotas } from './mascotas/vista.js';
import { iniciarNivel, pintarNivel } from './nivel/vista.js';
import { iniciarPasivas, pintarPasivas } from './pasivas/vista.js';
import { iniciarPestanas } from './pestanas/vista.js';
import { iniciarPiedras, pintarPiedras } from './piedras/vista.js';
import { iniciarRunas, pintarRunas } from './runas/vista.js';
import { iniciarSala } from './sala/vista.js';
import { iniciarSubida } from './subida/vista.js';
import { iniciarTienda, pintarTienda } from './tienda/vista.js';
import { iniciarVentana } from '../comun/ventana.js';

// Pinta todas las pantallas del menú: al abrir el juego y al volver de una misión.
export function pintarMenu() {
  pintarNombre();
  pintarNivel();
  pintarHeroe();
  pintarHechizos();
  pintarMascotas();
  pintarEquipo();
  pintarRunas();
  pintarPasivas();
  pintarInventario();
  pintarForja();
  pintarPiedras();
  pintarTienda();
  pintarHistorial();
  pintarEscuadron();
}
export function iniciarMenu() {
  iniciarPestanas();
  iniciarSala();
  iniciarVentana();
  iniciarHeroe(pintarEscuadron);
  iniciarHechizos();
  iniciarMascotas();
  iniciarNivel();
  iniciarSubida();
  iniciarEquipo();
  iniciarInventario();
  iniciarForja();
  iniciarPiedras();
  iniciarAvisoObjeto();
  iniciarAvisoPiedra();
  iniciarTienda();
  iniciarRunas();
  iniciarPasivas();
  iniciarEscuadron();
  iniciarEncargos();
  iniciarEnciclopedia();
  iniciarLogros();
  iniciarControles();
  iniciarHerrero();
}
