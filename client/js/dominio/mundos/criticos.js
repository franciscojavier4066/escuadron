import { MON } from './monstruos.js';

// Críticos de los enemigos (pedido de Francisco): solo los jefes y subjefes, en todos sus ataques.
export const CRITICO = {
  subjefe: 0.2, // también los mini-jefes, los guardianes de cofre y los de los meteoritos
  jefe: 0.25, // el jefe final del mapa
  dano: 1.75, // lo mismo que un crítico de los héroes
  tope: 0.6, // parte de la vida máxima que un crítico no pasa: en la furia final no mata de un golpe a un héroe sano
};

export function probCritico(m) {
  if (!m) return 0;
  if (m.fin) return CRITICO.jefe;
  return MON[m.t]?.boss || m.gd > 0 ? CRITICO.subjefe : 0;
}
// `dano`: lo que quitaría el golpe normal, ya con las defensas. Si eso solo ya pasa del tope, se queda igual.
export const conCritico = (dano, vidaMaxima) => Math.max(dano, Math.min(dano * CRITICO.dano, vidaMaxima * CRITICO.tope));
