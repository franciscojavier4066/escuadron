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

// Lo que el héroe hace solo. `id` es el nombre en el perfil; `dt`, su explicación para quien juega con el dedo.
const AUTOMATICOS = [
  {
    id: 'auto',
    n: 'Ataque básico automático',
    d: `Tu héroe ataca solo al enemigo más cercano que alcance, sin detenerse ni dejar de caminar. A cambio, su ataque básico llega ${Math.round((1 - AUTO_ALCANCE) * 100)} % menos lejos. En la partida se cambia con la tecla A o el botón Auto.`,
    dt: `Tu héroe ataca solo al enemigo más cercano que alcance, sin detenerse. A cambio, su ataque básico llega ${Math.round((1 - AUTO_ALCANCE) * 100)} % menos lejos.`,
    si: 'Ataque básico automático prendido: acércate y tu héroe ataca solo',
    no: 'Ataque básico automático apagado',
  },
  {
    id: 'autoh',
    n: 'Habilidades automáticas',
    d: 'Tu héroe lanza solo las habilidades que ya aprendiste cuando hay a quién darle o a quién curar. Con Q W E R también las lanzas tú. Las que te mueven de lugar siempre las decides tú.',
    dt: 'Tu héroe lanza solo las habilidades que ya aprendiste cuando hay a quién darle o a quién curar. También puedes tocarlas tú. Las que te mueven de lugar siempre las decides tú.',
    si: 'Habilidades automáticas prendidas: tu héroe las lanza solo',
    no: 'Habilidades automáticas apagadas: lánzalas tú',
  },
];

// `tactil`: dice si se juega con el dedo; ahí no se elige entre ratón y teclado.
export function crearControlesVM({ leer, guardar, tactil = () => false }) {
  let primeraVez = false;
  return {
    estado: () => ({
      titulo: primeraVez ? '¿Cómo quieres jugar?' : 'Controles',
      primeraVez,
      tactil: tactil(),
      automaticos: AUTOMATICOS.map(({ id, n, d, dt }) => ({ id, n, d: tactil() ? dt : d, prendido: !!leer()[id] })),
      modos: MODOS.map(({ id, n, d }) => ({ id, n, d, elegido: leer().ctl === id })),
    }),
    abrir: (primera) => (primeraVez = !!primera),
    // `id`: 'auto' (básico) o 'autoh' (habilidades). Devuelve el aviso.
    alternar(id) {
      const p = leer(),
        a = AUTOMATICOS.find((x) => x.id === id);
      p[id] = p[id] ? 0 : 1;
      if (tactil() && !p.ctl) p.ctl = MODOS[0].id; // quien no ha elegido controles empieza siempre en automático
      guardar();
      return p[id] ? a.si : a.no;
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
