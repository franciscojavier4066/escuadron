import { avanceEnPartida } from '../encargos/avance.js';
import { ENCARGO, GEMAS_SIN_HUEVO, NIVELES_ENCARGO, PRECIO_CAMBIAR, delNivel } from '../encargos/catalogo.js';
import { MASCOTAS } from '../mascotas/catalogo.js';
import { calidadDe } from '../objetos/calidad.js';
import { ITEMS, rolOk } from '../objetos/catalogo.js';
import { GK } from '../objetos/piedras.js';
import { guardarObjeto } from './guardar-objeto.js';

// Encargos del jugador: en el perfil, `encg` = { oferta: [id por cada nivel], toma: id del aceptado o '', hechos: cuántos cumplió }.
export function normEncargos(v) {
  const g = v && typeof v === 'object' ? v : {},
    guardada = Array.isArray(g.oferta) ? g.oferta : [],
    oferta = NIVELES_ENCARGO.map((nivel, i) => {
      const suyos = delNivel(nivel);
      return (suyos.find((E) => E.id === guardada[i]) || suyos[0]).id;
    });
  return { oferta, toma: oferta.includes(g.toma) ? g.toma : '', hechos: Math.max(0, Math.floor(+g.hechos || 0)) };
}
export const encargoAceptado = (p) => ENCARGO[p.encg.toma] || null;
// Aceptarlo, o dejarlo si ya era el aceptado. Solo se lleva uno a la vez.
export function alternarEncargo(p, id) {
  if (!p.encg.oferta.includes(id)) return false;
  p.encg.toma = p.encg.toma === id ? '' : id;
  return true;
}
// El que sigue de su mismo nivel; después del último vuelve el primero.
function siguiente(id) {
  const suyos = delNivel(ENCARGO[id].nivel);
  return suyos[(suyos.findIndex((E) => E.id === id) + 1) % suyos.length].id;
}
// Cambia con oro los que se ofrecen, menos el aceptado.
export function cambiarEncargos(p) {
  if (p.gold < PRECIO_CAMBIAR) return false;
  p.gold -= PRECIO_CAMBIAR;
  p.encg.oferta = p.encg.oferta.map((id) => (id === p.encg.toma ? id : siguiente(id)));
  return true;
}

const alguno = (lista) => lista[Math.floor(Math.random() * lista.length)];
export function huevosQueFaltan(p) {
  return MASCOTAS.map((M) => M.mundo).filter((mundo) => !p.masc.tiene[mundo] && !p.masc.huevos.includes(mundo));
}
// Un objeto que le sirve al héroe y que mejora lo que ya tiene; si ya lo tiene todo así, uno cualquiera (se cambia por oro).
function elegirObjeto(p, q, heroe) {
  const sirven = ITEMS.filter((it) => !it.set && !it.mundo && rolOk(it.rol, heroe)),
    mejoran = sirven.filter((it) => !p.items[it.id] || calidadDe(p, it.id).q < q);
  return { it: alguno(mejoran.length ? mejoran : sirven), q, sd: Math.floor(Math.random() * 10000) };
}
// Cada entrega cambia el perfil. Las que salen al azar devuelven qué tocó.
const ENTREGAR = {
  oro: (p, n) => void (p.gold += n),
  alimento: (p, n) => void (p.masc.alimento += n),
  gemas: (p, n) => void (p.masc.gemas += n),
  escamas: (p, n) => void (p.esc = (p.esc || 0) + n),
  pieles: (p, n) => void (p.pie = (p.pie || 0) + n),
  mat: (p, [i, n]) => void (p.mat[i] = (p.mat[i] || 0) + n),
  piedra(p, n) {
    const piedras = Array.from({ length: n }, () => alguno(GK));
    for (const k of piedras) p.gm[k] = (p.gm[k] || 0) + 1;
    return { piedras };
  },
  huevo(p) {
    const faltan = huevosQueFaltan(p);
    if (!faltan.length) {
      p.masc.gemas += GEMAS_SIN_HUEVO;
      return { gemas: GEMAS_SIN_HUEVO };
    }
    const mundo = alguno(faltan);
    p.masc.huevos = [...p.masc.huevos, mundo];
    return { huevo: MASCOTAS.find((M) => M.mundo === mundo) };
  },
  objeto(p, q, heroe) {
    const objeto = elegirObjeto(p, q, heroe);
    guardarObjeto(p, objeto);
    return { objeto };
  },
};
// Al terminar la partida. Si se cumplió, entrega el premio y su lugar lo toma otro del mismo nivel; si no, sigue aceptado.
// Devuelve null si no llevaba ninguno.
export function cobrarEncargo(p, { g, st, gano, heroe }) {
  const E = encargoAceptado(p);
  if (!E) return null;
  const { cumplido, fallo } = avanceEnPartida(E, g, st, gano);
  if (!cumplido) return { E, cumplido, fallo, suerte: {} };
  const suerte = {};
  for (const [k, v] of Object.entries(E.premio)) Object.assign(suerte, ENTREGAR[k](p, v, heroe));
  p.encg = {
    oferta: p.encg.oferta.map((id) => (id === E.id ? siguiente(id) : id)),
    toma: '',
    hechos: p.encg.hechos + 1,
  };
  return { E, cumplido, fallo: '', suerte };
}
