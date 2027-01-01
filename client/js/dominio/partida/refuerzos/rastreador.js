import { UPG } from '../../objetos/cofres.js';
import { ITEMS } from '../../objetos/catalogo.js';
import { idec } from '../../objetos/calidad.js';
import { RECETAS } from '../evoluciones-catalogo.js';
import { NIVEL_PARTIDA, SVE } from '../pasivas-catalogo.js';

// Flecha Rastreadora: lleva hasta lo que cayó para ti. Solo mira lo que ya viaja en el resumen, así que cada pantalla calcula las suyas.
// flechas: cuántas se ven a la vez. dura: segundos que se ve la flecha de cada cosa, por nivel. No usa FUERZA porque no toca el daño; en el V cubre los 40 s que un «?» espera en el suelo.
export const RASTREADOR = { dura: [0, 12, 18, 25, 32, 40], flechas: 2 };

const ORDEN = { '?': 0, i: 1 }; // primero las pasivas, luego los objetos y al final las mejoras; el oro no se señala
const orden = (tipo) => ORDEN[tipo] ?? 2;
const esParaMi = (G, yo, tipo, dueno) =>
  tipo !== 'g' && ((tipo !== '?' && tipo !== 'i') || dueno === yo || !G.pl[dueno] || !!G.pl[dueno][15]);
const nombreDe = (tipo, v) =>
  tipo === '?' ? 'Pasiva' : tipo === 'i' ? ITEMS[idec(v).i]?.n || 'Objeto' : UPG[tipo]?.[0] || 'Mejora';

// Recuerda cuándo vio caer cada cosa, con el reloj de la partida: así la pausa no gasta el tiempo de la flecha.
export function crearRastreador() {
  let vistos = new Map(),
    partida = null,
    reloj = 0;
  // Lo que todavía se señala, lo más importante primero: [{ x, y, tipo, nombre, d, queda }], con `queda` en segundos.
  return function rastrear({ G, yo, nivel, x, y }) {
    if (G.mid !== partida || G.ht2 < reloj) vistos = new Map();
    partida = G.mid;
    reloj = G.ht2;
    const dura = RASTREADOR.dura[nivel] || 0;
    if (!dura) return [];
    return G.dr
      .filter(([, tipo, , , , dueno]) => esParaMi(G, yo, tipo, dueno))
      .map(([id, tipo, dx, dy, v]) => {
        if (!vistos.has(id)) vistos.set(id, reloj);
        return {
          x: dx,
          y: dy,
          tipo,
          nombre: nombreDe(tipo, v),
          d: Math.hypot(dx - x, dy - y),
          queda: vistos.get(id) + dura - reloj,
        };
      })
      .filter((c) => c.queda > 0)
      .sort((a, b) => orden(a.tipo) - orden(b.tipo) || a.d - b.d);
  };
}

// Con cuál de las pasivas que llevas se combina la pasiva i; null si con ninguna. No dice qué sale: eso se descubre jugando.
// p: pasivas del jugador como las da `leerJugador`.
export function seCombinaCon(p, i) {
  const unidas = new Set([...p.evoluciones.map((e) => SVE[e]), ...p.supremas.map((r) => RECETAS[r])].flatMap((R) => [R.a, R.b])),
    lleva = (k) => p.niveles.some(([j]) => j === k) && !unidas.has(k);
  if (unidas.has(i)) return null;
  const parejas = SVE.flatMap((E) => (E.a === i ? [E.b] : E.b === i ? [E.a] : []));
  return parejas.find(lleva) ?? null;
}
// ¿En el próximo «?» puede salir una pasiva que se combina con las que llevas?
export function puedeCombinar(p) {
  const niveles = new Map(p.niveles),
    hayLugar = niveles.size < p.espacios,
    puedeSalir = (i) => (niveles.has(i) ? niveles.get(i) < NIVEL_PARTIDA : hayLugar);
  return SVE.flatMap((E) => [E.a, E.b]).some((i) => puedeSalir(i) && seCombinaCon(p, i) != null);
}
