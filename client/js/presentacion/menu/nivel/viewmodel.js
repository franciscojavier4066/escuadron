import { ENER } from '../../../dominio/heroes/energia.js';
import { ROLES } from '../../../dominio/heroes/heroes.js';
import { MAX_POR_ESTADISTICA, PUNTOS } from '../../../dominio/heroes/puntos.js';
import { moverPunto, nivelDe, puntosLibres } from '../../../dominio/perfil/nivel.js';
import { recuperarEnergia } from './recuperar-energia.js';

const num = (n) => n.toLocaleString('es-MX');
// `base`: lo que el héroe tiene en el nivel 1, sin objetos.
const TEXTOS = {
  vida: { n: 'Vida', c: '#4ade80', base: (R) => R.hp },
  energia: { n: 'Energía', c: '#38bdf8', base: (R, rol) => ENER[rol].e[0] },
  ataque: { n: 'Ataque', c: '#ff9f43', base: (R) => R.atk, nota: 'También sube tus habilidades' },
  armadura: { n: 'Armadura', c: '#cbd5e1', base: (R) => R.ar, nota: 'Contra daño físico' },
  resistencia: { n: 'Res. mágica', c: '#a78bfa', base: (R) => R.mr, nota: 'Contra daño mágico' },
  critico: { n: 'Crítico', c: '#ff7a59', pct: true, base: (R) => R.crit },
  velocidad: { n: 'Velocidad', c: '#5eead4', pct: true, base: () => 0, nota: 'Caminas más rápido' },
  regeneracion: {
    n: 'Energía por segundo',
    c: '#22d3ee',
    pct: true,
    base: (R, rol) => (ENER[rol].e[0] ? ENER[rol].e[2] / ENER[rol].e[0] : 0),
    nota: 'De tu energía máxima',
  },
};
const valor = (v, pct) => (pct ? `${num(Math.round(v * 1000) / 10)} %` : num(v));

// Nivel permanente del jugador, su experiencia y el reparto de puntos.
export function crearNivelVM({ leer, guardar }) {
  const ficha = (p, libres, { id, da }) => {
    const { n, c, pct, base, nota = '' } = TEXTOS[id],
      R = ROLES[p.role],
      puntos = p.pts[id] || 0,
      deBase = base(R, p.role),
      sinEnergia = (id === 'energia' || id === 'regeneracion') && !deBase;
    return {
      id,
      n,
      c,
      puntos,
      maximo: MAX_POR_ESTADISTICA,
      total: sinEnergia ? '0' : (id === 'velocidad' ? '+' : '') + valor(deBase + puntos * da, pct),
      gana: puntos && !sinEnergia ? `+${valor(puntos * da, pct)} por tus puntos` : '',
      nota: sinEnergia ? `${R.hn} no usa energía` : nota,
      cadaPunto: `+${valor(da, pct)} por punto`,
      puedeSumar: libres > 0 && puntos < MAX_POR_ESTADISTICA,
      puedeQuitar: puntos > 0,
    };
  };
  return {
    estado() {
      const p = leer(),
        { nivel, lleva, pide } = nivelDe(p.exp),
        libres = puntosLibres(p),
        plural = libres === 1 ? 'punto' : 'puntos';
      return {
        nivel,
        experiencia: pide == null ? 'Nivel máximo' : `${num(lleva)} / ${num(pide)} de experiencia`,
        porcentaje: pide == null ? 100 : Math.floor((lleva / pide) * 100),
        libres,
        aviso: libres ? `${libres} ${plural} por repartir` : 'Ver estadísticas',
        puntos: libres
          ? `Tienes ${libres} ${plural} por repartir`
          : pide == null
            ? 'Ya repartiste todos tus puntos'
            : `Te faltan ${num(pide - lleva)} de experiencia para otro punto`,
        heroe: ROLES[p.role].hn,
        energia: recuperarEnergia(p.role),
        fichas: PUNTOS.map((x) => ficha(p, libres, x)),
      };
    },
    mover(id, cuanto) {
      if (moverPunto(leer(), id, cuanto)) guardar();
    },
  };
}
