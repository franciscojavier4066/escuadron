import { AUTO_ALCANCE } from '../../../dominio/heroes/basico.js';

const MODOS = [
  {
    id: 'raton',
    n: 'Ratón (estilo MOBA)',
    d: 'Clic derecho: moverte · Clic izquierdo: ataque básico (kiteo: da clic derecho justo cuando sale el golpe para moverte sin esperar) · Q W E R: habilidades · D: destello hacia el cursor',
    aviso: 'Controles: ratón. Clic derecho para moverte, clic izquierdo para atacar, D para el destello',
  },
  {
    id: 'teclado',
    n: 'Teclado (flechas)',
    d: 'Flechas: moverte · Espacio: ataque básico (con flechas y Espacio presionados sigues caminando después de cada golpe) · Q W E R: habilidades · todo apunta solo al enemigo más cercano (sin usar el mouse) · D: destello hacia donde caminas',
    aviso: 'Controles: teclado. Flechas para moverte, Espacio para atacar, D para el destello',
  },
];

const AUTO = {
  n: 'Ataque básico automático',
  d: `Tu héroe ataca solo al enemigo más cercano que alcance, y sigue caminando después de cada golpe. A cambio, su ataque básico llega ${Math.round((1 - AUTO_ALCANCE) * 100)} % menos lejos. En la partida se cambia con la tecla A o el botón Auto.`,
};

export function crearControlesVM({ leer, guardar }) {
  let primeraVez = false;
  return {
    estado: () => ({
      titulo: primeraVez ? '¿Cómo quieres jugar?' : 'Controles',
      primeraVez,
      auto: { ...AUTO, prendido: !!leer().auto },
      modos: MODOS.map(({ id, n, d }) => ({ id, n, d, elegido: leer().ctl === id })),
    }),
    abrir: (primera) => (primeraVez = !!primera),
    alternarAuto() {
      const p = leer();
      p.auto = p.auto ? 0 : 1;
      guardar();
      return p.auto ? 'Ataque básico automático prendido: acércate y tu héroe ataca solo' : 'Ataque básico automático apagado';
    },
    // Guarda el modo y dice qué avisar y si era la primera vez.
    elegir(id) {
      const m = MODOS.find((x) => x.id === id) || MODOS[0],
        eraPrimeraVez = primeraVez;
      leer().ctl = m.id;
      guardar();
      return { aviso: m.aviso, eraPrimeraVez };
    },
  };
}
