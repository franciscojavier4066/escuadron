// Fisuras que jalan: el tirón es igual para todas y depende solo del reloj de la partida.
export const FISURA = {
  radio: 330,
  cada: 2.6, // segundos entre tirones
  aviso: 0.9,
  fuerza: 125, // píxeles que recorre a un héroe
};
export function tironEn(t) {
  const n = Math.floor(t / FISURA.cada),
    falta = (n + 1) * FISURA.cada - t;
  return { n, carga: Math.max(0, 1 - falta / FISURA.aviso) };
}
