import { OBJETOS_DE_PAREJA } from '../../../dominio/objetos/parejas/parejas.js';

// Colores de cada familia de armas, para el icono y para el héroe: { luz, principal, sombra, detalle }.
const P = (luz, principal, sombra, detalle) => ({ luz, principal, sombra, detalle });
export const PALETAS = {
  plasma: P('#fecdd3', '#ff6b6b', '#a83244', '#fff1f2'),
  chispa: P('#cffafe', '#22b8cf', '#0e5f73', '#fef08a'),
  penumbra: P('#a5b4fc', '#4f46a5', '#272252', '#e0e7ff'),
  rompecorazas: P('#e7b8a0', '#a8674f', '#5e3226', '#e2e8f0'),
  serrada: P('#e5e7eb', '#8b929e', '#4b5160', '#f87171'),
  vacio: P('#c4b5fd', '#5b2fb0', '#2a1259', '#f0abfc'),
  asedio: P('#ffffff', '#c3cddb', '#7a879a', '#ef4444'),
  archimago: P('#c7d2fe', '#3f51c9', '#232d7a', '#fde047'),
  verdugo: P('#ef4444', '#6b1220', '#33070f', '#fca5a5'),
  eclipse: P('#fde68a', '#3a3158', '#1d1730', '#fbbf24'),
};
// Un dibujo por cada objeto de ese tipo que hace pareja con un arma: { id: crear(paleta, familia) }.
export const dePareja = (tipo, crear) =>
  Object.fromEntries(
    OBJETOS_DE_PAREJA.filter((it) => it.tipo === tipo).map((it) => [it.id, crear(PALETAS[it.familia], it.familia)]),
  );
