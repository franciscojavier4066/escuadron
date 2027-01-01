import { leerJugador, nivelDePasiva } from '../../dominio/partida/leer-resumen.js';
import { RASTREADOR, crearRastreador, puedeCombinar } from '../../dominio/partida/refuerzos/rastreador.js';
import { G, L, idx } from '../partida/estado.js';
import { flechaConTexto, separar } from './flecha-orilla.js';
import { enPantalla, puntoEnOrilla } from './orilla.js';

// Flecha Rastreadora: en el borde, hacia lo que cayó para ti y no alcanzas a ver. Se desvanece cuando se le acaba el tiempo.
const COLOR = { '?': '#ffd54a', i: '#a3ff5c' },
  COLOR_MEJORA = '#7dd3fc',
  SE_APAGA = 3; // segundos
const rastrear = crearRastreador();

export function dibujarRastreador(t) {
  const st = G.pl[idx];
  if (!L || !st) return;
  const cosas = rastrear({ G, yo: idx, nivel: nivelDePasiva(st, 'rastreador'), x: L.x, y: L.y });
  if (!cosas.length || st[6]) return;
  const puestas = [],
    lejos = cosas.filter((c) => !enPantalla(c.x, c.y)).slice(0, RASTREADOR.flechas);
  for (const c of lejos) {
    const combina = c.tipo === '?' && puedeCombinar(leerJugador(st).pasivas),
      texto = `${c.nombre}${combina ? ' · puede combinar' : ''} · ${Math.round(c.d / 20)} m`,
      alfa = Math.min(1, c.queda / SE_APAGA) * (0.85 + 0.15 * Math.sin(t * 5));
    flechaConTexto(separar(puntoEnOrilla(c.x, c.y), puestas), COLOR[c.tipo] || COLOR_MEJORA, '#f7ffe8', texto, alfa);
  }
}
