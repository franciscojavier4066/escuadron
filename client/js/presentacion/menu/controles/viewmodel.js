import { AUTO_ALCANCE } from '../../../dominio/heroes/basico.js';
import { modoDe } from '../../../dominio/perfil/controles.js';

const MODOS = [
  {
    id: 'raton',
    n: 'Ratón (estilo MOBA)',
    d: 'Clic derecho: moverte · Clic izquierdo: ataque básico (kiteo: da clic derecho justo cuando sale el golpe para moverte sin esperar) · Q W E R: habilidades · D y F: hechizos',
    aviso: 'Controles: ratón. Clic derecho para moverte, clic izquierdo para atacar, D y F para los hechizos',
  },
  {
    id: 'teclado',
    n: 'Teclado (flechas)',
    d: 'Flechas: moverte · Espacio: ataque básico (con flechas y Espacio presionados sigues caminando después de cada golpe) · Q W E R: habilidades · todo apunta solo al enemigo más cercano (sin usar el mouse) · D y F: hechizos',
    aviso: 'Controles: teclado. Flechas para moverte, Espacio para atacar, D y F para los hechizos',
  },
];

// Lo único que el héroe hace solo: las habilidades siempre las lanza el jugador (pedido de Francisco).
// `dt`: la explicación para quien juega con el dedo.
const BASICO = {
  n: 'Ataque básico automático',
  d: `Tu héroe ataca solo al enemigo más cercano que alcance, sin detenerse ni dejar de caminar. A cambio, su ataque básico llega ${Math.round((1 - AUTO_ALCANCE) * 100)} % menos lejos. En la partida se cambia con la tecla A o el botón Auto.`,
  dt: `Tu héroe ataca solo al enemigo más cercano que alcance, sin detenerse, y el botón ⚔ se quita para dejar más espacio. A cambio, su ataque básico llega ${Math.round((1 - AUTO_ALCANCE) * 100)} % menos lejos.`,
  si: 'Ataque básico automático prendido: acércate y tu héroe ataca solo',
  no: 'Ataque básico automático apagado',
};

// `tactil`: dice si se juega con el dedo; ahí no se elige entre ratón y teclado.
export function crearControlesVM({ leer, guardar, tactil = () => false }) {
  let primeraVez = false;
  return {
    estado: () => ({
      titulo: primeraVez ? '¿Cómo quieres jugar?' : 'Controles',
      primeraVez,
      tactil: tactil(),
      automatico: { n: BASICO.n, d: tactil() ? BASICO.dt : BASICO.d, prendido: !!leer().auto },
      modos: MODOS.map(({ id, n, d }) => ({ id, n, d, elegido: modoDe(leer()) === id })),
    }),
    abrir: (primera) => (primeraVez = !!primera),
    // Prende o apaga el ataque básico automático. Devuelve el aviso.
    alternarAuto() {
      const p = leer();
      p.auto = p.auto ? 0 : 1;
      p.ctl = modoDe(p); // sin controles elegidos, el perfil vuelve a lo inicial al abrir el juego
      guardar();
      return p.auto ? BASICO.si : BASICO.no;
    },
    // Guarda el modo y dice qué avisar y si era la primera vez.
    elegir(id) {
      const m = MODOS.find((x) => x.id === id) || MODOS.find((x) => x.id === modoDe(leer())),
        eraPrimeraVez = primeraVez;
      leer().ctl = m.id;
      guardar();
      return { aviso: m.aviso, eraPrimeraVez };
    },
  };
}
