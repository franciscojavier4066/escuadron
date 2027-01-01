import { clamp } from '../comun/util.js';
import { ROLES } from '../heroes/heroes.js';
import { MATERIALES } from '../mundos/materiales.js';
import { WORLDS } from '../mundos/mundos.js';
import { ganadosDe } from '../mundos/progreso.js';
import { ITEM } from '../objetos/catalogo.js';
import { kindLo } from '../objetos/equipo.js';
import { BAGMAX, BAGST } from '../objetos/mejora.js';
import { GEMS, GK, SOCK } from '../objetos/piedras.js';
import { normRu } from '../objetos/runas.js';
import { normForjadas } from './arsenal.js';
import { normComb } from './combinaciones.js';
import { normDur } from './efectividad.js';
import { ACHI, BKK } from './logros.js';
import { LLEVAR_GRATIS } from '../partida/pasivas-catalogo.js';
import { normEncargos } from './encargos.js';
import { normHechizos } from './hechizos.js';
import { normMascotas } from './mascotas.js';
import { normExp, normPts } from './nivel.js';
import { normPas, normPase, normPasl } from './pasivas.js';
import { normReli } from './reliquias.js';

export const defProf = () => ({
  v: 2,
  name: 'Piloto',
  role: 'luchador',
  gold: 200,
  slots: 3,
  wp: {},
  items: {},
  lo: [],
  gm: { rf: 0, ve: 0, fu: 0, vi: 0, en: 0 },
  sk: {},
  hist: [],
  tot: { m: 0, win: 0, k: 0, best: 0 },
  exp: 0,
  pts: {},
  comb: [],
  reli: {},
  masc: normMascotas(),
  hech: normHechizos(),
  encg: normEncargos(),
  pas: {},
  pase: LLEVAR_GRATIS,
  pasl: [],
  auto: 1, // básico automático
  bk: {},
  ach: {},
  mat: [0, 0, 0, 0],
  up: {},
  fj: normForjadas(),
  dur: {},
  bag: [0, 0, 0, 0],
  ru: { b: 0, s: [0, 0, 0, 0], f: ['fza', 'vida'] },
});
export function normProf(p) {
  const d = defProf();
  p = p && typeof p === 'object' ? p : {};
  const r = {
    ...d,
    ...p,
    tot: { ...d.tot, ...(p.tot || {}) },
    items: Object.fromEntries(
      Object.entries(p.items || {})
        .filter(([id, n]) => ITEM[id] && n)
        .map(([id, n]) => [
          id,
          n && typeof n === 'object' && n.q >= 1 && n.q <= 3 ? { q: n.q | 0, sd: Math.max(0, n.sd | 0) % 10000 } : 1,
        ]),
    ),
    hist: Array.isArray(p.hist) ? p.hist.slice(0, 15) : [],
    lo: Array.isArray(p.lo) ? kindLo(p.lo.filter((id) => ITEM[id])).slice(0, 10) : [],
  };
  r.slots = Math.max(3, Math.min(10, +r.slots | 0 || 3));
  r.wp = {};
  for (const W0 of WORLDS)
    if (W0.maps) {
      const b = ganadosDe(W0, (p.wp || {})[W0.id]);
      r.wp[W0.id] = W0.maps.map((_, i) => clamp(Math.round(+b[i]), -1, 3) || (+b[i] === 0 ? 0 : -1));
    }
  r.lo = r.lo.slice(0, r.slots);
  if (!ROLES[r.role]) r.role = 'luchador';
  r.ru = normRu(p.ru);
  r.name = String(r.name || 'Piloto').slice(0, 16);
  r.gold = Math.max(0, Math.round(+r.gold || 0));
  r.esc = Math.max(0, Math.round(+p.esc || 0));
  r.pie = Math.max(0, Math.round(+p.pie || 0));
  for (const { clave } of MATERIALES) r[clave] = Math.max(0, Math.round(+p[clave] || 0));
  r.mat = [0, 1, 2, 3].map((i) => Math.max(0, Math.round(+(p.mat || [])[i] || 0)));
  r.up = Object.fromEntries(
    Object.entries(p.up && typeof p.up === 'object' ? p.up : {})
      .filter(([id, v]) => ITEM[id] && r.items[id] && (v | 0) > 0)
      .map(([id, v]) => [id, Math.min(9, v | 0)]),
  );
  r.fj = normForjadas(p.fj);
  r.dur = normDur(p.dur, r.items);
  r.bag = [0, 1, 2, 3].map((i) => Math.max(0, Math.min(BAGST * BAGMAX, Math.round(+(p.bag || [])[i] || 0))));
  r.gm = Object.fromEntries(GK.map((k) => [k, Math.max(0, Math.round(+(p.gm || {})[k] || 0))]));
  r.sk = Object.fromEntries(
    Object.entries(p.sk && typeof p.sk === 'object' ? p.sk : {}).filter(([id, k]) => SOCK[id] && GEMS[k] && r.items[id]),
  );
  r.comb = normComb(p.comb);
  r.reli = normReli(p.reli);
  r.masc = normMascotas(p.masc);
  r.hech = normHechizos(p.hech);
  r.encg = normEncargos(p.encg);
  r.pas = normPas(p.pas);
  r.pase = normPase(p.pase);
  r.pasl = normPasl(p.pasl, r.pas, r.pase);
  r.exp = normExp(p.exp, r.tot);
  r.pts = normPts(p.pts, r.exp);
  // Quien aún no elige sus controles empieza con el básico en automático.
  r.auto = !p.ctl || p.auto ? 1 : 0;
  r.lo = [...new Set(r.lo)].filter((id) => !!r.items[id]);
  r.bk = Object.fromEntries(BKK.map((k) => [k, Math.max(0, Math.round(+(p.bk || {})[k] || 0))]));
  r.ach = Object.fromEntries(
    Object.entries(p.ach && typeof p.ach === 'object' ? p.ach : {})
      .filter(([k, v]) => ACHI[k] && +v > 0)
      .map(([k, v]) => [k, +v]),
  );
  return r;
}
