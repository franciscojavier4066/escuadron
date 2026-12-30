import { alcanceBasico } from '../../heroes/basico.js';
import { ROLES } from '../../heroes/heroes.js';
import { KITS } from '../../heroes/kits/index.js';
import { dmgMon } from '../dano.js';
import { masAlcance } from '../efectos-objetos.js';
import { pstats } from '../estadisticas.js';
import { H, setDK, setFC } from '../estado.js';
import { encadenar, enCono, enLinea } from './objetivos.js';

const RETRASO = 60, // en línea, el elegido ya se movió un poco cuando llega el golpe: igual le pega
  APERTURA = 0.9,
  ANCHO = 26,
  CHISPA = { cada: 3, saltos: 2, salta: 260, dano: 0.6 }; // pasiva de Voltra

// Lo que suma cada básico según lo que traía preparado.
function fuerza(P) {
  let f = 1;
  if (P.rs?.has('triada')) {
    P.tri = (P.tri || 0) + 1;
    if (P.tri % 3 === 0) f += 0.5;
  }
  if (P.rafN > 0) {
    P.rafN--;
    f += 0.6;
  }
  if (P.bf.golpe > 0) {
    f += KITS[P.rl].e.extra;
    P.bf.golpe = 0;
  }
  return f;
}
function disparar(P, a, largo, elegido, dano, S) {
  const m =
    elegido ||
    H.mons
      .filter((q) => q.hp > 0 && enLinea(q, { x: P.x, y: P.y, a, largo, ancho: ANCHO }))
      .map((q) => ({ q, u: (q.x - P.x) * Math.cos(a) + (q.y - P.y) * Math.sin(a) }))
      .reduce((mejor, o) => (mejor && mejor.u <= o.u ? mejor : o), null)?.q;
  if (!m) return;
  if (P.rl === 'tirador') {
    P.cnt = (P.cnt || 0) + 1;
    if (P.cnt % 4 === 0) setFC(1);
  }
  dmgMon(m, dano, P, S);
  setFC(0);
  if (P.rl !== 'voltra') return;
  P.vc = (P.vc || 0) + 1;
  if (P.vc % CHISPA.cada) return;
  const vivos = H.mons.filter((q) => q === m || q.hp > 0);
  for (const q of encadenar(vivos, m, CHISPA.saltos, CHISPA.salta).slice(1)) dmgMon(q, dano * CHISPA.dano, P, S);
}
// `blanco`: a quién eligió el básico automático.
export function basico(P, tx, ty, blanco) {
  setDK('b');
  const S = pstats(P),
    a = Math.atan2(ty - P.y, tx - P.x),
    largo = alcanceBasico(P.rl, P.auto, masAlcance(P));
  if (P.rl === 'luchador') {
    P.stk = Math.min(5, (P.bf.stk > 0 ? P.stk || 0 : 0) + 1);
    P.bf.stk = 3;
  }
  const dano = S.atk * fuerza(P),
    elegido = blanco && Math.hypot(blanco.x - P.x, blanco.y - P.y) < largo + blanco.r + RETRASO ? blanco : null;
  if (!ROLES[P.rl].melee) {
    disparar(P, a, largo, elegido, dano, S);
    return;
  }
  for (const m of H.mons)
    if (m.hp > 0 && (m === elegido || enCono(m, { x: P.x, y: P.y, a, largo, apertura: APERTURA }))) dmgMon(m, dano, P, S);
}
