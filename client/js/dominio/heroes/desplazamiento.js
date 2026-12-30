// A dónde lleva a su héroe una habilidad que lo mueve. Lo calculan igual el anfitrión y la pantalla de quien la lanza.
const DETRAS = 46; // px más allá del enemigo, para quedar a su espalda

// `desde`: { x, y, rumbo } (rumbo: hacia dónde camina, o null). `hacia`: el punto que apuntó.
export function destinoDeSalto({ hacia, alcance }, desde, punto) {
  const dx = punto.x - desde.x,
    dy = punto.y - desde.y,
    d = Math.hypot(dx, dy) || 1,
    ir = (a, largo) => ({ x: desde.x + Math.cos(a) * largo, y: desde.y + Math.sin(a) * largo }),
    a = Math.atan2(dy, dx);
  if (hacia === 'atras') return ir(a + Math.PI, alcance);
  if (hacia === 'espalda') return ir(a, Math.min(alcance, d) + DETRAS);
  if (hacia === 'lado') {
    // Al lado hacia el que ya venía caminando; quieto, a su derecha.
    const lado = desde.rumbo != null && Math.sin(desde.rumbo - a) < 0 ? -1 : 1;
    return ir(a + (lado * Math.PI) / 2, alcance);
  }
  return ir(a, Math.min(alcance, d));
}
export const segundosDeSalto = ({ v }, desde, destino) => Math.hypot(destino.x - desde.x, destino.y - desde.y) / v;
// Las que pegan donde cae el héroe esperan a que termine su salto.
const AL_CAER = ['luchadore', 'kaele'];
export const segundosDeVuelo = (kit, desde, destino) =>
  destino && AL_CAER.includes(kit.id) ? segundosDeSalto(kit.salto, desde, destino) : 0;
// Dentro de su alcance, el punto que apuntó.
export function puntoAlcanzable({ alcance }, desde, x, y) {
  const d = Math.hypot(x - desde.x, y - desde.y);
  if (!alcance || d <= alcance) return { x, y };
  return { x: desde.x + ((x - desde.x) / d) * alcance, y: desde.y + ((y - desde.y) / d) * alcance };
}
