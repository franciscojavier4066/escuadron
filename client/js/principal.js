// Punto de entrada: une las capas y arranca el juego.
import { LUGAR } from './datos/almacen.js';
import { alAvisar } from './datos/avisos.js';
import { connectDb } from './datos/perfil-repositorio.js';
import { connectRoom, presOf, publicarPartida, syncMe } from './datos/sala.js';
import { conectarPuertos } from './dominio/partida/puertos.js';
import { loop, loopDeFondo } from './presentacion/bucle.js';
import { $ } from './presentacion/comun/dom.js';
import { iniciarMedidas } from './presentacion/dibujo/mundo.js';
import { prepararSprites } from './presentacion/graficos/preparar.js';
import { iniciarCombinaciones } from './presentacion/hud/combinaciones/vista.js';
import { iniciarDescripcion } from './presentacion/hud/descripcion/vista.js';
import { iniciarEleccion } from './presentacion/hud/eleccion/vista.js';
import { iniciarEspectador } from './presentacion/hud/espectador/vista.js';
import { iniciarBajar } from './presentacion/hud/bajar/vista.js';
import { iniciarSubir } from './presentacion/hud/subir/vista.js';
import { iniciarBolsa } from './presentacion/hud/inventario/vista.js';
import { iniciarTiendaPartida } from './presentacion/hud/tienda/vista.js';
import { iniciarTactil } from './presentacion/comun/tactil.js';
import { iniciarControlesTactiles } from './presentacion/tactil/tactil.js';
import { iniciarLatido } from './presentacion/latido.js';
import { iniciarCuenta } from './presentacion/menu/cuenta/vista.js';
import { iniciarMenu, pintarMenu } from './presentacion/menu/menu.js';
import { iniciarTitulo } from './presentacion/menu/titulo.js';
import { iniciarEntrada } from './presentacion/partida/entrada.js';
import { iniciarLienzo } from './presentacion/partida/lienzo.js';
import { iniciarSalida } from './presentacion/partida/terminar.js';
import { iniciarRecorrido } from './presentacion/recorrido/recorrido.js';
import { iniciarMusica } from './presentacion/sonido/musica.js';
import { iniciarTutorial } from './presentacion/tutorial/tutorial.js';

conectarPuertos({ leerJugador: presOf, publicar: publicarPartida });
const pintarGuardado = (enLinea) => {
  $('savePill').textContent = enLinea ? 'Guardado en línea' : `Guardado en ${LUGAR}`;
};
pintarGuardado(false);
alAvisar('guardado', pintarGuardado);
alAvisar('perfil', () => {
  syncMe();
  pintarMenu();
});

iniciarTactil(); // antes que los demás: decide qué controles y textos se muestran
syncMe(); // la sala parte con la calidad, las mejoras y la efectividad guardadas
prepararSprites();
iniciarRecorrido(); // antes que los demás: mientras está abierto, las teclas son suyas
iniciarMenu();
iniciarLienzo();
iniciarDescripcion();
iniciarBolsa();
iniciarTiendaPartida();
iniciarEleccion();
iniciarSubir();
iniciarBajar();
iniciarEspectador();
iniciarCombinaciones();
iniciarSalida();
iniciarEntrada();
iniciarControlesTactiles();
iniciarTutorial();
iniciarMedidas();
pintarMenu();
iniciarTitulo();
iniciarMusica();

requestAnimationFrame(loop);
iniciarLatido(loopDeFondo);
connectRoom();
connectDb();
iniciarCuenta();
