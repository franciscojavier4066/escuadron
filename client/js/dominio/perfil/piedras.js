import { ITEM, ITEMS } from '../objetos/catalogo.js';
import { KIND } from '../objetos/equipo.js';
import { EXITO_AL_COLOCAR, EXITO_AL_QUITAR, GK, NIVEL_MAX_PIEDRA, SOCK, codigoPiedra, piedra } from '../objetos/piedras.js';
import { PRECIO_HUECO, PRECIO_LIMPIAR, PRECIO_QUITAR_PIEDRA } from '../objetos/precios.js';

// Piedras de dragón del jugador. En el perfil:
//   gm:  las guardadas, { código: cuántas } (el código dice el tipo y el nivel; ver objetos/piedras.js)
//   sk:  las puestas, { objeto: código }
//   suc: los objetos con el hueco sucio porque ahí se rompió una, { objeto: 1 }
//   hue: las piezas de set a las que ya les abrió un hueco, { objeto: 1 }
const NIVELES = Array.from({ length: NIVEL_MAX_PIEDRA }, (_, i) => i + 1);
const CODIGOS = GK.flatMap((k) => [k, ...NIVELES.map((u) => codigoPiedra(k, u))]);
const datos = (v) => (v && typeof v === 'object' ? v : {});

export const normGuardadas = (gm) =>
  Object.fromEntries(
    CODIGOS.map((c) => [c, Math.max(0, Math.round(+datos(gm)[c] || 0))]).filter(([c, n]) => n || GK.includes(c)),
  );
// Las piezas de set que no traen hueco: se les puede abrir uno.
export const SIN_HUECO = ITEMS.filter((it) => it.set && !SOCK[it.id]).map((it) => it.id);
export const normAbiertos = (hue, items) =>
  Object.fromEntries(SIN_HUECO.filter((id) => items[id] && datos(hue)[id]).map((id) => [id, 1]));
const aceptaPiedra = (id, hue) => !!(SOCK[id] || hue[id]);
export const normPuestas = (sk, items, hue) =>
  Object.fromEntries(Object.entries(datos(sk)).filter(([id, c]) => aceptaPiedra(id, hue) && items[id] && piedra(c)));
export const normSucios = (suc, items, sk, hue) =>
  Object.fromEntries(
    Object.keys(datos(suc))
      .filter((id) => aceptaPiedra(id, hue) && items[id] && !sk[id])
      .map((id) => [id, 1]),
  );

// Las guardadas, por tipo y nivel: [{ …piedra, tengo }].
export const guardadas = (p) => CODIGOS.filter((c) => p.gm[c] > 0).map((c) => ({ ...piedra(c), tengo: p.gm[c] }));
export function guardarPiedra(p, codigo, n = 1) {
  p.gm[codigo] = (p.gm[codigo] || 0) + n;
  if (!p.gm[codigo] && !GK.includes(codigo)) delete p.gm[codigo];
}
// Lo que cuesta abrirle el hueco a esta pieza: depende de cuántos lleva abiertos en su set.
export function precioHueco(p, id) {
  const abiertos = Object.keys(p.hue).filter((x) => ITEM[x].set === ITEM[id].set).length;
  return Math.round(PRECIO_HUECO.oro * (1 + PRECIO_HUECO.sube) ** abiertos);
}
// Cuántas piedras acompañarían a la de este objeto: los demás tipos de pieza (casco, botas…) que ya tienen una.
// Cuentan aunque no las lleves puestas, para que quitarse el equipo no suba la suerte; dos armas cuentan como una.
export const piedrasJunto = (p, id) =>
  new Set(
    Object.keys(p.sk)
      .map((x) => KIND[x])
      .filter((k) => k !== KIND[id]),
  ).size;
// Cuántas veces de cada 100 sale bien colocar una piedra en este objeto.
export const exitoAlColocar = (p, id) => EXITO_AL_COLOCAR.primera - EXITO_AL_COLOCAR.baja * piedrasJunto(p, id);
// El hueco de un objeto: { estado: 'libre' | 'puesta' | 'sucio' | 'cerrado', piedra }, o null si no puede tener.
// `cerrado` es una pieza de set a la que se le puede abrir, y trae su `precio`; `libre` trae su `exito` en %.
export function huecoDe(p, id) {
  if (!aceptaPiedra(id, p.hue))
    return SIN_HUECO.includes(id) ? { estado: 'cerrado', piedra: null, precio: precioHueco(p, id) } : null;
  const puesta = piedra(p.sk[id]);
  if (puesta) return { estado: 'puesta', piedra: puesta };
  return p.suc[id] ? { estado: 'sucio', piedra: null } : { estado: 'libre', piedra: null, exito: exitoAlColocar(p, id) };
}
// Los objetos del jugador que tienen hueco o lo pueden tener.
export const conHueco = (p) => [...Object.keys(SOCK), ...SIN_HUECO].filter((id) => p.items[id] && ITEM[id]);

// Prueba suerte. Si falla, la piedra se pierde y el hueco queda sucio. Devuelve null si no se puede colocar.
export function colocarPiedra(p, id, codigo, azar = Math.random) {
  if (!p.items[id] || huecoDe(p, id)?.estado !== 'libre' || !(p.gm[codigo] > 0)) return null;
  const exito = azar() * 100 < exitoAlColocar(p, id);
  guardarPiedra(p, codigo, -1);
  if (exito) p.sk[id] = codigo;
  else p.suc[id] = 1;
  return { exito };
}
// Cobra `precio` y llama a `hacer` si el hueco está en ese estado y alcanza el oro.
function pagando(p, id, estado, precio, hacer) {
  const falta = Math.max(0, precio - p.gold);
  if (huecoDe(p, id)?.estado !== estado || falta) return { ok: false, falta };
  p.gold -= precio;
  hacer();
  return { ok: true, falta: 0 };
}
// Prueba suerte: la piedra vuelve con su nivel a las guardadas o se rompe. El hueco queda libre en los dos casos.
export function quitarPiedra(p, id, azar = Math.random) {
  const exito = azar() * 100 < EXITO_AL_QUITAR,
    pago = pagando(p, id, 'puesta', PRECIO_QUITAR_PIEDRA, () => {
      if (exito) guardarPiedra(p, p.sk[id]);
      delete p.sk[id];
    });
  return { ...pago, exito: pago.ok && exito };
}
export const abrirHueco = (p, id) => pagando(p, id, 'cerrado', precioHueco(p, id), () => (p.hue[id] = 1));
export const limpiarHueco = (p, id) => pagando(p, id, 'sucio', PRECIO_LIMPIAR, () => delete p.suc[id]);
