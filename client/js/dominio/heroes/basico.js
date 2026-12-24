import { ROLES } from './heroes.js';

// Ataque básico automático: el héroe pega solo, a cambio de un alcance más corto.
export const AUTO_ALCANCE = 0.85;
// `mas`: lo que alargan los proyectiles sus objetos; no cuenta cuerpo a cuerpo.
export const alcanceBasico = (rl, auto, mas = 1) => ROLES[rl].rng * (auto ? AUTO_ALCANCE : 1) * (ROLES[rl].melee ? 1 : mas);

// Plantas (curan a quien las rompe) y sellos de la Torre (uno falso es una emboscada): los decide el jugador.
export const SOLO_A_MANO = ['P', 'Q'];

// El enemigo más cercano al que el básico automático llega. `destino`: hacia dónde camina, o null si está quieto.
// enemigos: [{ x, y, r, t }]
export function blancoAutomatico({ rl, x, y, destino, mas }, enemigos) {
  const alcance = alcanceBasico(rl, true, mas);
  let mejor = null,
    cerca = Infinity;
  for (const m of enemigos) {
    if (SOLO_A_MANO.includes(m.t)) continue;
    const d = Math.hypot(m.x - x, m.y - y);
    // Medio radio y no el entero: el enemigo puede alejarse mientras se prepara el golpe.
    if (d < cerca && d <= alcance + m.r / 2) {
      mejor = m;
      cerca = d;
    }
  }
  // Un cuerpo a cuerpo que huye no se detiene a pegarle a quien lo persigue.
  const huye = mejor && destino && ROLES[rl].melee && (destino.x - x) * (mejor.x - x) + (destino.y - y) * (mejor.y - y) < 0;
  return huye ? null : mejor;
}
