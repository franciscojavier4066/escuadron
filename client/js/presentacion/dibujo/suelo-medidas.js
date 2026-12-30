export const LOSA = 128; // lado de una losa, en unidades del mapa
const HOLGURA = 32; // lo que puede moverse la imagen al temblar la pantalla

// Cuántas losas hacen falta para cubrir la pantalla desde cualquier punto del mapa.
export const losasPara = (largo) => Math.ceil((largo + HOLGURA * 2) / LOSA) + 1;

// Qué parte del suelo se ve: `desde` (en el mapa) y `recorte` (en la imagen de losas), sin salirse del mapa.
function tramo(camara, losas, mapa) {
  const origen = Math.floor((camara - HOLGURA) / LOSA) * LOSA,
    desde = Math.max(0, origen),
    hasta = Math.min(mapa, origen + losas * LOSA);
  return { desde, recorte: desde - origen, largo: Math.max(0, hasta - desde) };
}
export const sueloVisible = (camX, camY, columnas, filas, ancho, alto) => ({
  x: tramo(camX, columnas, ancho),
  y: tramo(camY, filas, alto),
});
