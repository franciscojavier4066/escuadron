import { ESPACIOS_PASIVAS, SVP } from './pasivas-catalogo.js';

import { ITEMS } from '../objetos/catalogo.js';
import { leerDesgaste } from '../objetos/desgaste.js';
import { ENJAMBRE } from '../mundos/monstruos.js';

// Los monstruos del enjambre (los arma `infoEnjambre` en enjambre.js), con la misma forma que los demás monstruos.
export function leerEnjambre(en) {
  const L = [];
  for (let i = 0; i + 3 < (en?.length || 0); i += 4) {
    const e = en[i + 3];
    L.push([en[i], ENJAMBRE[e >> 9] || 'Di', en[i + 1], en[i + 2], e & 127, e & 128 ? 1 : 0, e & 256 ? 1 : 0, null, 0, 0, null]);
  }
  return L;
}
// Da nombre a los datos de un jugador que viajan por la red (los arma `snap` en resumen.js).
const lista = (v, vacia) => (Array.isArray(v) ? v : vacia);

// Puntos de efectividad que cada objeto lleva perdidos en la misión: { id: puntos }.
export const desgasteDe = (st = []) =>
  Object.fromEntries(
    lista(st[40], [])
      .map((n) => leerDesgaste(+n || 0))
      .filter(({ i }) => ITEMS[i])
      .map(({ i, puntos }) => [ITEMS[i].id, puntos]),
  );

// En qué nivel tiene esa pasiva; 0 si no la tiene.
export const nivelDePasiva = (st, id) => lista(st?.[38]?.[0], []).find(([i]) => SVP[i]?.id === id)?.[1] || 0;

export function leerJugador(st = []) {
  const [vida, vidaMax, nivel, xp, escudo] = st,
    fx = lista(st[27], []),
    pasivas = st[38];
  return {
    vida,
    vidaMax,
    nivel,
    xp,
    escudo,
    caido: !!st[6],
    revivir: st[7],
    vuelve: +st[42] || 0, // segundos que le faltan para volver solo
    oro: st[8],
    critico: st[9],
    armadura: st[10],
    resistencia: st[11],
    salio: !!st[15],
    botin: lista(st[16], []),
    recargaDestello: st[19],
    tesoros: lista(st[20], []),
    energia: st[21],
    energiaMax: st[22],
    energiaPorSegundo: (st[34] || [])[3] || 0,
    rangos: st[24] || [0, 0, 0, 0],
    pociones: st[25] || [0, 0, 0],
    ataque: st[26] || 0,
    poder: (st[34] || [])[2] || 0,
    eliminados: +st[37] || 0,
    desgaste: desgasteDe(st),
    efectos: {
      curacion: fx[0] || 0,
      furia: fx[1] || 0,
      energia: !!fx[4],
      veneno: { t: fx[2] || 0, cargas: fx[3], dano: fx[8] },
      fuego: { t: fx[5] || 0, dano: fx[9] },
      hielo: { t: fx[6] || 0, congelado: !!fx[7], dano: fx[10] },
      marca: fx[11] || 0,
      sello: fx[12] || 0,
      fantasma: fx[13] || 0,
      debil: fx[14] || 0,
    },
    // niveles: [[pasiva, nivel]…], evoluciones: [combinación…], supremas: [receta de evolución…], oferta: [pasiva…] o null, tiempo para elegir (0: sin límite), turno: número de la oferta
    pasivas: pasivas
      ? {
          niveles: pasivas[0],
          evoluciones: pasivas[1] || [],
          supremas: lista(pasivas[6], []),
          oferta: lista(pasivas[2], null),
          tiempo: pasivas[3],
          turno: pasivas[4] | 0,
          espacios: pasivas[5] || ESPACIOS_PASIVAS,
        }
      : null,
  };
}
