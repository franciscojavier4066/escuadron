import { ROLES } from './heroes.js';

// Ataque básico automático: el héroe pega solo, a cambio de un alcance más corto.
export const AUTO_ALCANCE = 0.85;
export const alcanceBasico = (rl, auto) => ROLES[rl].rng * (auto ? AUTO_ALCANCE : 1);

// Plantas (curan a quien las rompe) y sellos de la Torre (uno falso es una emboscada): los decide el jugador.
const SOLO_A_MANO = ['P', 'Q'];

const APUNTA = 0.6; // radianes a cada lado del rumbo que cuentan como «hacia ahí»
const giro = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

// A quién pega el básico automático: el más cercano hacia donde apunta el jugador; si ahí no hay nadie, el más cercano.
//   destino   { x, y } hacia dónde camina, o null si está quieto
//   rumbo     ángulo al que apunta, o null si no apunta
//   enemigos  [{ x, y, r, t, inv }]; `inv`: ahora mismo no recibe daño
export function blancoAutomatico({ rl, x, y, destino = null, rumbo = null }, enemigos) {
  const alcance = alcanceBasico(rl, true),
    // Un cuerpo a cuerpo que se aleja no se detiene a pegarle a quien lo persigue.
    huyeDe = (m) => destino && ROLES[rl].melee && (destino.x - x) * (m.x - x) + (destino.y - y) * (m.y - y) < 0,
    alcanzables = enemigos
      .map((m) => ({ m, d: Math.hypot(m.x - x, m.y - y) }))
      // Medio radio y no el entero: el enemigo puede alejarse mientras se prepara el golpe.
      .filter(({ m, d }) => d <= alcance + m.r / 2 && !m.inv && !SOLO_A_MANO.includes(m.t) && !huyeDe(m)),
    apuntados = rumbo == null ? [] : alcanzables.filter(({ m }) => giro(Math.atan2(m.y - y, m.x - x), rumbo) < APUNTA),
    masCercano = (lista) => lista.reduce((a, b) => (a && a.d <= b.d ? a : b), null);
  return (masCercano(apuntados) || masCercano(alcanzables))?.m ?? null;
}
