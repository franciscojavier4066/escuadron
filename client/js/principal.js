// Punto de entrada: une las capas y arranca el juego.
import { alAvisar } from './datos/avisos.js';
import { connectDb } from './datos/perfil-repositorio.js';
import { connectRoom, presOf, publicarPartida, syncMe } from './datos/sala.js';
import { conectarPuertos } from './dominio/partida/puertos.js';
import { loop } from './presentacion/bucle.js';
import { $ } from './presentacion/comun/dom.js';
import { iniciarMedidas } from './presentacion/dibujo/mundo.js';
import { prepararSprites } from './presentacion/graficos/preparar.js';
import { iniciarBolsa } from './presentacion/hud/bolsa.js';
import { iniciarCombinaciones } from './presentacion/hud/combinaciones/vista.js';
import { iniciarDescripcion } from './presentacion/hud/descripcion.js';
import { iniciarMenu } from './presentacion/menu/eventos.js';
import { renderMenu } from './presentacion/menu/menu.js';
import { iniciarSala } from './presentacion/menu/sala.js';
import { iniciarTitulo } from './presentacion/menu/titulo.js';
import { iniciarEntrada } from './presentacion/partida/entrada.js';
import { iniciarLienzo } from './presentacion/partida/lienzo.js';
import { iniciarSalida } from './presentacion/partida/terminar.js';
import { iniciarRecorrido } from './presentacion/recorrido/recorrido.js';
import { iniciarMusica } from './presentacion/sonido/musica.js';
import { iniciarTutorial } from './presentacion/tutorial/tutorial.js';

conectarPuertos({ leerJugador: presOf, publicar: publicarPartida });
alAvisar('guardado', (enLinea) => {
  $('savePill').textContent = enLinea ? 'Guardado en línea' : 'Guardado en este navegador';
});
alAvisar('perfil', () => {
  syncMe();
  renderMenu();
});

prepararSprites();
iniciarRecorrido(); // antes que los demás: mientras está abierto, las teclas son suyas
iniciarSala();
iniciarMenu();
iniciarLienzo();
iniciarDescripcion();
iniciarBolsa();
iniciarCombinaciones();
iniciarSalida();
iniciarEntrada();
iniciarTutorial();
iniciarMedidas();
renderMenu();
iniciarTitulo();
iniciarMusica();

requestAnimationFrame(loop);
connectRoom();
connectDb();
