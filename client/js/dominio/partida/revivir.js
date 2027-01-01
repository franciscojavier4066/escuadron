import { CURM } from '../mundos/mapa.js';
import { revive } from './dano.js';
import { nivelDe, valorDe } from './refuerzos/catalogo.js';

// Cómo vuelve a la pelea quien cae. Si todos los vivos se paran en su círculo lo reviven pronto; si nadie llega, vuelve
// solo ahí mismo al pasar el tiempo, pero con poca vida. Tiempos en segundos y vida en partes de la máxima.
export const REVIVIR = {
  ayuda: { tarda: 5, vida: 0.4, radio: 130, salvador: 1.3 },
  solo: { tarda: 30, vida: 0.2, inmune: 3 },
};
const juegan = (h) => h.pl.filter((P) => !P.left).length;
// En Enfrentamiento no se revive, y sin compañeros caer es perder: ahí la pasiva que acorta la espera no sirve.
export const seRevive = (h) => !CURM.pvp && juegan(h) > 1;

// Retorno Veloz: qué parte del tiempo queda. Vale para el que cayó, lo revivan o vuelva solo.
const parteDelTiempo = (P) => 1 - (nivelDe(P, 'retorno') ? valorDe(P, 'retorno', 'tiempo') : 0);
const esperaSolo = (P) => REVIVIR.solo.tarda * parteDelTiempo(P);
// Segundos que le faltan a un caído para volver solo; 0 si no está caído o aquí no se vuelve solo.
export const faltaParaVolver = (h, P) =>
  P.dead && !P.left && seRevive(h) ? Math.max(1, Math.ceil(esperaSolo(P) - (P.cae || 0))) : 0;

function volver(P, vida) {
  P.x = P.dx;
  P.y = P.dy;
  revive(P, vida);
}
export function pasoRevivir(h, live, dt) {
  // Sin nadie en pie, o con la nave ya despegando, la misión se acaba.
  if (CURM.pvp || !live.length || h.ex?.go) return;
  const { ayuda, solo } = REVIVIR;
  for (const P of h.pl) {
    if (!P.dead || P.left) continue;
    if (live.every((Q) => Math.hypot(Q.x - P.dx, Q.y - P.dy) < ayuda.radio))
      P.rev += (dt * (live.some((Q) => Q.rs?.has('salvador')) ? ayuda.salvador : 1)) / parteDelTiempo(P);
    else P.rev = Math.max(0, P.rev - dt * 0.5);
    P.cae = (P.cae || 0) + dt;
    if (P.rev >= ayuda.tarda) volver(P, ayuda.vida);
    else if (P.cae >= esperaSolo(P)) {
      volver(P, solo.vida);
      P.bf.inv = solo.inmune; // vuelve sin nadie al lado: le da tiempo de apartarse
    }
  }
}
