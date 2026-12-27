import { AMULETOS, ANILLOS, BOTAS, CINTURONES, GUANTES } from './accesorios.js';
import { ARMADURAS, CAPAS, CASCOS, ESCUDOS } from './cuerpo.js';
import { FAMILIAS } from './familias.js';
import { describir } from './texto.js';

// Lo que cuesta un objeto según su nivel, igual que los demás de la Tienda.
const PRECIO = { 5: 300, 7: 400, 12: 800, 13: 900, 15: 1200, 18: 1800 };
const LISTAS = [
  ['casco', CASCOS],
  ['armadura', ARMADURAS],
  ['botas', BOTAS],
  ['capa', CAPAS],
  ['cinturon', CINTURONES],
  ['guantes', GUANTES],
  ['anillo', ANILLOS],
  ['amuleto', AMULETOS],
  ['mano', ESCUDOS],
];
export const TIPOS_CON_PAREJA = LISTAS.map(([tipo]) => tipo);

const mayuscula = (t) => t[0].toUpperCase() + t.slice(1);
// Los 55 objetos que faltaban. No cambiar el orden: su lugar en el catálogo viaja por la red.
export const OBJETOS_DE_PAREJA = LISTAS.flatMap(([tipo, lista]) =>
  lista.map(([familia, n, lv, s]) => ({
    id: tipo + mayuscula(familia),
    n,
    lv,
    p: PRECIO[lv],
    col: FAMILIAS[familia].col,
    tipo,
    familia,
    ...(lista === ESCUDOS && { escudo: 1 }),
    s,
    d: describir(s),
  })),
);
// { arma: { tipo: id } } con las piezas que ya existían y las nuevas.
export const PAREJAS = Object.fromEntries(
  Object.entries(FAMILIAS).map(([familia, { arma, par }]) => [
    arma,
    { ...par, ...Object.fromEntries(OBJETOS_DE_PAREJA.filter((it) => it.familia === familia).map((it) => [it.tipo, it.id])) },
  ]),
);
const ARMA_DE = Object.fromEntries(Object.entries(PAREJAS).flatMap(([arma, par]) => Object.values(par).map((id) => [id, arma])));
// El arma que hace pareja con esa pieza, o undefined.
export const armaDePareja = (id) => ARMA_DE[id];
