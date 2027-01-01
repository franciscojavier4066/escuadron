import { ITEM } from '../objetos/catalogo.js';
import { EXITO_AL_COLOCAR, GK, NIVEL_MAX_PIEDRA, SOCK, codigoPiedra, piedra } from '../objetos/piedras.js';
import { PRECIO_LIMPIAR, PRECIO_QUITAR_PIEDRA } from '../objetos/precios.js';

// Piedras de dragón del jugador. En el perfil:
//   gm:  las guardadas, { código: cuántas } (el código dice el tipo y el nivel; ver objetos/piedras.js)
//   sk:  las puestas, { objeto: código }
//   suc: los objetos con el hueco sucio porque ahí se rompió una, { objeto: 1 }
const NIVELES = Array.from({ length: NIVEL_MAX_PIEDRA }, (_, i) => i + 1);
const CODIGOS = GK.flatMap((k) => [k, ...NIVELES.map((u) => codigoPiedra(k, u))]);
const datos = (v) => (v && typeof v === 'object' ? v : {});

export const normGuardadas = (gm) =>
  Object.fromEntries(
    CODIGOS.map((c) => [c, Math.max(0, Math.round(+datos(gm)[c] || 0))]).filter(([c, n]) => n || GK.includes(c)),
  );
export const normPuestas = (sk, items) =>
  Object.fromEntries(Object.entries(datos(sk)).filter(([id, c]) => SOCK[id] && items[id] && piedra(c)));
export const normSucios = (suc, items, sk) =>
  Object.fromEntries(
    Object.keys(datos(suc))
      .filter((id) => SOCK[id] && items[id] && !sk[id])
      .map((id) => [id, 1]),
  );

// Las guardadas, por tipo y nivel: [{ …piedra, tengo }].
export const guardadas = (p) => CODIGOS.filter((c) => p.gm[c] > 0).map((c) => ({ ...piedra(c), tengo: p.gm[c] }));
export function guardarPiedra(p, codigo, n = 1) {
  p.gm[codigo] = (p.gm[codigo] || 0) + n;
  if (!p.gm[codigo] && !GK.includes(codigo)) delete p.gm[codigo];
}
// El hueco de un objeto: { estado: 'libre' | 'puesta' | 'sucio', piedra }, o null si no tiene hueco.
export function huecoDe(p, id) {
  if (!SOCK[id]) return null;
  const puesta = piedra(p.sk[id]);
  return { estado: puesta ? 'puesta' : p.suc[id] ? 'sucio' : 'libre', piedra: puesta };
}
export const conHueco = (p) => Object.keys(SOCK).filter((id) => p.items[id] && ITEM[id]);

// Prueba suerte. Si falla, la piedra se pierde y el hueco queda sucio. Devuelve null si no se puede colocar.
export function colocarPiedra(p, id, codigo, azar = Math.random) {
  if (!p.items[id] || huecoDe(p, id)?.estado !== 'libre' || !(p.gm[codigo] > 0)) return null;
  const exito = azar() < EXITO_AL_COLOCAR;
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
// La piedra vuelve entera, con su nivel, a las guardadas.
export const quitarPiedra = (p, id) =>
  pagando(p, id, 'puesta', PRECIO_QUITAR_PIEDRA, () => {
    guardarPiedra(p, p.sk[id]);
    delete p.sk[id];
  });
export const limpiarHueco = (p, id) => pagando(p, id, 'sucio', PRECIO_LIMPIAR, () => delete p.suc[id]);
