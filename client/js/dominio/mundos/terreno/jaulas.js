// Jaulas del Salón de las Cadenas: un círculo avisa dónde caerá y, al cerrarse, nadie cruza el borde caminando.
export const JAULAS = {
  cada: 11, // segundos entre una y otra
  aviso: 1.2,
  cierra: 3.2, // segundos cerrada; al final sus cadenas golpean a quien siga adentro
  radio: 170,
  dano: 0.2, // parte de la vida máxima de ese golpe
};
const BORDE = 18;

// Deja `p` del mismo lado del borde en el que estaba. `antes`: su lugar anterior. Devuelve true si lo detuvo.
export function encerrar({ x, y, r }, antes, p) {
  const adentro = Math.hypot(antes.x - x, antes.y - y) < r,
    dx = p.x - x,
    dy = p.y - y,
    d = Math.hypot(dx, dy) || 1,
    limite = adentro ? r - BORDE : r + BORDE;
  if (adentro ? d <= limite : d >= limite) return false;
  p.x = x + (dx / d) * limite;
  p.y = y + (dy / d) * limite;
  return true;
}
