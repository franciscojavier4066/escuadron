import { EFECTIVIDAD_BAJA } from '../../../dominio/objetos/efectividad.js';
import { MAX_POR_ESTADISTICA } from '../../../dominio/heroes/puntos.js';
import { TIEMPO, segundosDeMision } from '../../../dominio/mundos/tiempo.js';
import { NIVEL_JUGADOR_MAXIMO } from '../../../dominio/perfil/nivel.js';
import { AUTO_ALCANCE } from '../../../dominio/heroes/basico.js';

const minutos = (zonas, dificultad) => String(segundosDeMision(zonas, dificultad) / 60).replace('.', ',');
const MENOS = Math.round((1 - AUTO_ALCANCE) * 100);
// Lo básico de la partida, en un solo lugar.
const TEMAS = [
  '<b>Moverte y atacar:</b> <b>clic derecho</b> moverte · <b>clic izquierdo</b> ataque básico (mantén para seguir atacando)',
  '<b>En el celular:</b> ponlo en horizontal. Apoya el pulgar en la mitad izquierda y arrástralo para caminar; a la derecha están el ataque (<b>⚔</b>), las habilidades y el destello, y apuntan solos al enemigo más cercano. Lo demás está en los botones de arriba.',
  '<b>Habilidades:</b> <b>Q W E</b> habilidades · <b>R</b> definitiva · cada nivel da 1 punto para aprender o mejorar Q W E (hasta 5) y R (niveles 6, 11 y 16) con el <b>botón naranja</b> que sale sobre la habilidad o <b>Mayús + tecla</b> (si aún no la tienes, basta con su tecla) · un clic en una habilidad la lanza al enemigo más cercano · <b>D</b> destello en línea recta · <b>⚙ Controles</b> para jugar con las flechas',
  `<b>Nivel de jugador:</b> es permanente y se ve arriba en el menú (el nivel 1 a 20 del héroe se reinicia en cada misión). Cada misión da experiencia según el nivel que alcanzó tu héroe, más si ganas y según la dificultad. Cada nivel, hasta el ${NIVEL_JUGADOR_MAXIMO}, da 1 punto para tus estadísticas base (hasta ${MAX_POR_ESTADISTICA} en cada una).`,
  '<b>Dificultad:</b> Normal, Difícil, Experto o Diabólico (la elige el anfitrión). Más difícil = más monstruos, más fuertes, más oro y objetos de mejor calidad: Mejorado (2 estadísticas extra), Épico (3–4) y Diabólico (4 + una pasiva de equipo).',
  `<b>Tiempo:</b> cada misión tiene un reloj, arriba junto al objetivo. Los mapas de 3 zonas dan ${minutos(3, 0)} min en Normal, ${minutos(3, 1)} en Difícil, ${minutos(3, 2)} en Experto y ${minutos(3, 3)} en Diabólico; los más largos, más. Avisa cuando faltan ${TIEMPO.aviso} s. Si se acaba no pierdes: empieza la <b>furia final</b>. Llegan subjefes sin parar (no dan nada), caen meteoritos cada vez más seguido y el jefe se vuelve más rápido y más fuerte, hasta que lo venzas. La Torre del Abismo y Enfrentamiento no tienen reloj.`,
  '<b>Energía:</b> Q, W, E y R gastan energía (el tanque también un poco de vida). El ataque básico es gratis. La energía se recarga sola y crece con tu nivel.',
  '<b>Tesoros:</b> hay cofres de bronce (fácil), plata (media) y oro (difícil). Al acercarte salen guardianes; derrótalos y quédate junto al cofre para abrirlo. Dan oro, objetos, curación, escudo temporal y pasivas que duran toda la misión. Si un aliado cae, una flecha te lleva a su círculo.',
  '<b>Reliquias:</b> Glaciar Eco, Cuenca de Peste, Cumbre de Tormenta, Grieta del Vacío y Bastión Carmesí esconden una cada uno, lejos del camino. Al acercarte, un destello en el borde de la pantalla y en el minimapa te guía. Quien la toca da su bono a todo el equipo por el resto de la misión, y al terminar todos la suman a su colección y ganan oro.',
  `<b>Efectividad del equipo:</b> cada objeto empieza al 100 % y se gasta en las misiones según se usa: armas y guantes al atacar; tomos, anillos y amuletos al lanzar habilidades; cascos, armaduras y escudos al recibir daño; botas al caminar; capas y cinturones con el daño y al caminar. Sus estadísticas bajan en la misma medida: al 60 % da el 60 %. Bajo ${EFECTIVIDAD_BAJA} % te avisa y al 0 % no da nada, pero nunca se rompe. Se repara con oro en <b>Equipo</b> o con el herrero de la Torre. En la práctica y en Enfrentamiento no se gasta.`,
  '<b>Entorno:</b> las rocas grandes son sólidas: nadie las atraviesa y frenan los disparos enemigos. Las plantas curativas se rompen a golpes: curan a todo el equipo y un poco más a quien da el último golpe. Vuelven a crecer.',
  '<b>Kiteo:</b> el básico tiene una preparación corta en la que te detienes. Justo cuando sale el golpe o el proyectil, da clic derecho para moverte y cortar el final de la animación; el siguiente ataque llega igual de rápido. Si te mueves antes de que salga, cancelas el golpe. En modo Teclado, con flechas y Espacio presionados caminas solo entre golpes.',
  `<b>Ataque automático:</b> se prende en <b>⚙ Controles</b> o, en la partida, con <b>A</b> o el botón <b>Auto</b>. Tu héroe ataca solo al enemigo más cercano que alcance, primero hacia donde apuntas (el cursor si ataca a distancia; hacia donde caminas si es cuerpo a cuerpo o usas teclado), sin detenerse, pero su básico llega ${MENOS} % menos lejos. Las plantas curativas las atacas tú: apúntales y mantén el ataque.`,
  '<b>Habilidades automáticas:</b> se prenden en <b>⚙ Controles</b>. Tu héroe lanza solo las que ya aprendiste: las de daño al enemigo más cercano, las de curar o proteger cuando alguien está herido y las definitivas cuando hay varios enemigos o un jefe. Destello de Voltra, Retirada de Sable y Avalancha de Gorrak te mueven de lugar: esas las lanzas tú.',
  '<b>Revivir:</b> si alguien cae, todos los vivos se paran en su círculo 5 s para revivirlo.',
];

export const comoSeJuega = () => `<ul class="steps">${TEMAS.map((t) => `<li>${t}</li>`).join('')}</ul>`;
