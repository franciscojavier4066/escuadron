import { H } from '../estado.js';

// Lo que una habilidad deja en el mapa un rato (estandarte, brasas, muro, burbuja…). Solo existe en la PC del anfitrión:
// las demás pantallas la dibujan con el evento de la habilidad y su duración del catálogo.
//   { P, k, x, y, radio, t, paso(z, dt), cada, tic(z), fin(z), … }   `t` son los segundos que le quedan
export function ponerZona(z) {
  (H.zonas ||= []).push({ sig: 0, ...z });
}
export const zonas = () => H.zonas || [];
export function pasoZonas(h, dt) {
  if (!h.zonas?.length) return;
  for (const z of h.zonas) {
    if (z.P.left) {
      z.t = 0;
      continue;
    }
    z.paso?.(z, dt);
    if (z.tic && (z.sig -= dt) <= 0) {
      z.sig += z.cada;
      z.tic(z);
    }
    z.t -= dt;
    if (z.t <= 0) z.fin?.(z);
  }
  h.zonas = h.zonas.filter((z) => z.t > 0);
}
const cruza = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
// ¿Un muro de ceniza corta la línea entre los dos puntos?
export const muroEntre = (x0, y0, x1, y1) =>
  zonas().some(({ muro: w, t }) => {
    if (!w || t <= 0) return false;
    return (
      cruza(x0, y0, x1, y1, w.x0, w.y0) * cruza(x0, y0, x1, y1, w.x1, w.y1) < 0 &&
      cruza(w.x0, w.y0, w.x1, w.y1, x0, y0) * cruza(w.x0, w.y0, w.x1, w.y1, x1, y1) < 0
    );
  });
