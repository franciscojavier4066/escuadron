// Decide cuándo avisar que un francotirador te apunta. Con varios a la vez, o seguidos, avisa una sola vez.
export const ALERTA = { cada: 8 }; // segundos entre un aviso y otro

const AVISO = {
  clave: 'francotirador',
  clase: 'peligro',
  importante: true,
  titulo: 'Francotirador',
  texto: '¡Alerta! Te está disparando un francotirador.',
};
// En el Bastión de la Vigilia, cuando no ven a ningún héroe, le disparan a la base (`quien` es -1).
const A_LA_BASE = { ...AVISO, clave: 'francotirador-base', texto: 'Le está disparando a la base desde lejos. ¡Sal a cazarlo!' };
export function crearAlertaFrancoVM() {
  let mision = null,
    antes = new Set(),
    ultimo = -Infinity;
  return {
    // miras: G.fr, los francotiradores apuntando · yo: tu lugar en la partida · ahora: segundos de un reloj que solo avanza.
    // Devuelve el aviso, o null si no toca.
    revisar(mid, miras, yo, ahora) {
      if (mid !== mision) {
        mision = mid;
        antes = new Set();
        ultimo = -Infinity;
      }
      const mias = (miras || []).filter(([, , , , carga, quien]) => (quien === yo || quien < 0) && carga <= 100),
        nuevos = mias.some(([id]) => !antes.has(id));
      antes = new Set(mias.map(([id]) => id));
      if (!nuevos || ahora - ultimo < ALERTA.cada) return null;
      ultimo = ahora;
      return mias.some((m) => m[5] === yo) ? AVISO : A_LA_BASE;
    },
  };
}
