import { MON } from '../../mundos/monstruos.js';

// A quién le toca cada habilidad. Solo miran posiciones: las usan el anfitrión y los efectos de cada pantalla.
const lejos = (a, x, y) => Math.hypot(a.x - x, a.y - y);
export const masCercano = (lista, x, y, alcance = Infinity) => {
  let mejor = null,
    cerca = alcance;
  for (const m of lista) {
    const d = lejos(m, x, y);
    if (d < cerca) [mejor, cerca] = [m, d];
  }
  return mejor;
};
// Del primero salta al más cercano que falte, hasta `saltos` veces.
export function encadenar(lista, primero, saltos, salta) {
  if (!primero) return [];
  const cadena = [primero],
    usados = new Set(cadena);
  while (cadena.length <= saltos) {
    const { x, y } = cadena.at(-1),
      m = masCercano(
        lista.filter((q) => !usados.has(q)),
        x,
        y,
        salta,
      );
    if (!m) break;
    usados.add(m);
    cadena.push(m);
  }
  return cadena;
}
export const esElite = (m) => !!(MON[m.t]?.boss || MON[m.t]?.franco || m.gd > 0);
// Rayo que busca a élites y jefes y vuelve a ellos entre salto y salto: [{ m, repite }]. Sin élites, pasa por los comunes.
export function rebotar(lista, desde, punto, { alcance, rebotes, salta }) {
  const cerca = lista.filter((m) => lejos(m, desde.x, desde.y) < alcance),
    elites = cerca.filter(esElite).sort((a, b) => lejos(a, punto.x, punto.y) - lejos(b, punto.x, punto.y)),
    comunes = cerca.filter((m) => !esElite(m));
  if (!elites.length) return encadenar(comunes, masCercano(comunes, punto.x, punto.y), rebotes - 1, salta).map((m) => ({ m }));
  const golpes = elites.slice(0, rebotes).map((m) => ({ m })),
    quedan = new Set(comunes);
  for (let n = 0; golpes.length < rebotes; n++) {
    const elite = elites[n % elites.length],
      comun = masCercano(quedan, elite.x, elite.y, salta);
    if (comun) {
      quedan.delete(comun);
      golpes.push({ m: comun });
    }
    if (golpes.length < rebotes && (comun || n < elites.length)) golpes.push({ m: elite, repite: 1 });
    else if (!comun) break;
  }
  return golpes;
}
export const enLinea = (m, { x, y, a, largo, ancho }) => {
  const dx = m.x - x,
    dy = m.y - y,
    u = dx * Math.cos(a) + dy * Math.sin(a),
    v = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)),
    r = m.r ?? 16;
  return u > -r && u < largo + r && v < ancho / 2 + r;
};
export const enCono = (m, { x, y, a, largo, apertura }) => {
  const d = lejos(m, x, y),
    r = m.r ?? 16;
  if (d > largo + r) return false;
  const da = Math.abs(((Math.atan2(m.y - y, m.x - x) - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
  return da < apertura || d < r + 24;
};
export const enCirculo = (m, { x, y, radio, radio0 = 0 }) => {
  const d = lejos(m, x, y),
    r = m.r ?? 16;
  return d < radio + r && d >= radio0 - (radio0 ? r * 0.5 : 0);
};
// Los cuatro brazos de la R de Brannor.
export const BRAZOS = [0, 1, 2, 3].map((n) => (n * Math.PI) / 2);
export const enCruz = (m, { x, y, a, radio, largo, ancho }) =>
  enCirculo(m, { x, y, radio }) || BRAZOS.some((b) => enLinea(m, { x, y, a: a + b, largo, ancho }));
