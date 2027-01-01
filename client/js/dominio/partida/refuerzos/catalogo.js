import { FUERZA, SVP } from '../pasivas-catalogo.js';

// Pasivas del «?» que no atacan solas: refuerzan los golpes, la defensa o el apoyo del héroe. El Pacto de Sangre está en pacto.js.
// Son los valores del nivel I y crecen con FUERZA, como las demás. Las partes van de 0 a 1.
export const REFUERZO = {
  eco: { cada: 4, radio: 90, dano: 0.35 }, // dano: parte del ataque
  filo: { vida: 0.35, dano: 0.12 },
  cadencia: { ataque: 0.08, proyectil: 0.15 }, // proyectil: cuánto más rápido se ve volar el básico
  rebote: { salta: 220, dano: 0.3, cada: 0.3 },
  piel: { refleja: 0.1, freno: 0.1 },
  aislante: { dano: 0.2, descarga: 0.2 },
  reserva: { vida: 0.3, escudo: 0.12, dura: 4, cada: 30 },
  firme: { tenacidad: 0.1, empuje: 0.2 },
  brisa: { destello: 0.1, velocidad: 0.1, dura: 2 },
  mana: { comun: 0.02, enjambre: 0.004, roca: 0.15, vida: 0.3 }, // partes de la energía máxima; vida: lo que cura a quien no usa energía
  cazador: { alcance: 0.06, alerta: 1200 },
  pulso: { radio: 320, ayuda: 0.1, solo: 0.5, repara: 0.25 }, // solo: qué parte queda sin aliados cerca
  retorno: { tiempo: 0.3 }, // cuánto menos tarda en volver de una caída
};
const LUGAR = Object.fromEntries(SVP.map((s, i) => [s.id, i]));

// Siguen funcionando aunque se junten en una evolución, igual que el oro del Imán: por eso no usan `svOn`.
export const nivelDe = (P, id) => P.sv?.[LUGAR[id]] | 0;
export const valorDe = (P, id, campo) => REFUERZO[id][campo] * FUERZA[nivelDe(P, id)];
export const valorEnNivel = (id, campo, nivel) => REFUERZO[id][campo] * (FUERZA[nivel] || 0);
