// Decide cuándo avisar que un francotirador te apunta. Con los tres a la vez, o seguidos, avisa una sola vez.
export const ALERTA = { cada: 8 }; // segundos entre un aviso y otro

const AVISO = {
  clave: 'francotirador',
  clase: 'peligro',
  importante: true,
  titulo: 'Francotirador',
  texto: '¡Alerta! Te está disparando un francotirador.',
};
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
      const ids = (miras || []).filter(([, , , , carga, quien]) => quien === yo && carga <= 100).map(([id]) => id),
        nuevos = ids.some((id) => !antes.has(id));
      antes = new Set(ids);
      if (!nuevos || ahora - ultimo < ALERTA.cada) return null;
      ultimo = ahora;
      return AVISO;
    },
  };
}
