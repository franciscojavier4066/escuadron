import { JCD, WW } from '../comun/constantes.js';
import { clamp, srng } from '../comun/util.js';
import { guaridaDe } from './guaridas.js';
import { WORLDS } from './mundos.js';
import { nearRiver } from './rios.js';
import { ARENA, centroArena } from './terreno/arena.js';
import { FORMAS } from './formas.js';
import { CHARCOS } from './terreno/charcos.js';
import { PARARRAYOS } from './terreno/pararrayos.js';
import { ANILLOS } from './terreno/anillos.js';
import { GRIETAS } from './terreno/grietas.js';
import { ECLIPSE } from './terreno/eclipse.js';
import { JAULAS } from './terreno/jaulas.js';
import { POZAS } from './terreno/pozas.js';
import { RAYOS } from './terreno/rayos.js';
import { NUBES } from './terreno/nubes.js';
import { LOSAS, cercaDeFranja } from './terreno/losas.js';
import { VIENTO, fogatas } from './terreno/viento.js';
import { DEFENSA, centroVigilia, estorbaDefensa } from './vigilia/defensa.js';
import { zonasLisas } from './terreno/lisas.js';
import { pvSpots } from '../partida/enfrentamiento.js';

export let WH = 6400;
export let ZN = 5;
export const ZH = 1280,
  FCELL = 200,
  FCOLS = Math.ceil(WW / FCELL);
export let FROWS = Math.ceil(WH / FCELL);
export let CURM = { w: 0, m: 0, lay: 'valle', boss: 0, destello: JCD, fza: [1, 1] };
// La guarida del mundo que se está jugando (guaridas.js), con la fuerza del mapa de donde se viene.
export function setMapGuarida() {
  const D = guaridaDe(CURM.w);
  cargar(CURM.w, CURM.m, { ...D, boss: 1, fza: CURM.fza });
  Object.assign(CURM, { guarida: D, drag: D.drag ? 1 : 0 });
}
export function setMap(w, m) {
  let W0 = WORLDS[w | 0];
  if (!W0 || W0.soon) {
    W0 = WORLDS[0];
    m = 0;
  }
  const D = W0.maps[clamp(m | 0, 0, W0.maps.length - 1)];
  cargar(WORLDS.indexOf(W0), W0.maps.indexOf(D), D);
}
function cargar(w, m, D) {
  ZN = D.z;
  WH = ZN * ZH;
  FROWS = Math.ceil(WH / FCELL);
  CURM = {
    w,
    m,
    lay: D.lay,
    boss: D.boss ? 1 : 0,
    ice: D.ice ? 1 : 0, // mapa helado (cada peligro va aparte)
    rio: D.rio ? 1 : 0,
    liso: D.liso ? 1 : 0,
    viento: D.viento ? { ...VIENTO, ...D.viento } : null,
    losas: D.losas ? { ...LOSAS, ...D.losas } : null,
    arena: D.arena ? { ...ARENA, ...D.arena } : null,
    charcos: D.charcos ? { ...CHARCOS, ...D.charcos } : null,
    nubes: D.nubes ? { ...NUBES, ...D.nubes } : null,
    pararrayos: D.pararrayos ? { ...PARARRAYOS, ...D.pararrayos } : null,
    rayos: D.rayos ? { ...RAYOS, ...D.rayos } : null,
    grietas: D.grietas ? { ...GRIETAS, ...D.grietas } : null,
    anillos: D.anillos ? { ...ANILLOS, ...D.anillos } : null,
    pozas: D.pozas ? { ...POZAS, ...D.pozas } : null,
    jaulas: D.jaulas ? { ...JAULAS, ...D.jaulas } : null,
    eclipse: D.eclipse ? { ...ECLIPSE, ...D.eclipse } : null,
    altares: D.altares || 0, // cuántos en cada zona
    ataudes: D.ataudes || 0,
    fisuras: D.fisuras || 0, // cuántas hay que romper en cada zona
    brotes: D.brotes ? 1 : 0,
    semilla: D.semilla ? 1 : 0,
    vigilia: D.vigilia ? { ...DEFENSA, ...D.vigilia } : null,
    colmenas: D.colmenas || null, // cuántas en cada oleada de su arena
    mon: D.mon || null,
    horda: D.horda || null,
    llama: D.llama || null,
    sub: D.sub || 'S',
    tiros: D.tiros || 1,
    destello: D.destello || JCD,
    fza: D.fza || [1 + 0.06 * m, 1 + 0.03 * m],
    tower: D.tower ? 1 : 0,
    pvp: D.pvp ? 1 : 0,
    bt: D.bt || 'J',
    n: D.n,
  };
  MAPC = { mid: null, ob: [] };
}
// Dónde empieza el equipo: abajo del mapa o, si hay que defender, junto al campamento.
export function inicioDelMapa() {
  if (!CURM.vigilia) return { x: WW / 2, y: WH - 260 };
  const c = centroVigilia();
  return { x: c.x, y: c.y + 190 };
}
export const zi = (z) => Math.min(4, Math.round((z * 4) / Math.max(1, ZN - 1)));
export const gateY = (g) => (g >= ZN - 1 ? -1e9 : WH - (g + 1) * ZH);
function makeMap(mid) {
  const R = srng(mid),
    r = (a, b) => a + R() * (b - a),
    ob = [],
    lay = CURM.lay;
  const inicio = inicioDelMapa();
  const ok = (o) => {
    if (Math.hypot(o.x - inicio.x, o.y - inicio.y) < o.r + 340) return false;
    if (CURM.vigilia) return !estorbaDefensa(o);
    if (o.y < o.r + 700 && Math.abs(o.x - WW / 2) < 700) return false;
    for (let g = 1; g < ZN; g++) if (Math.abs(o.y - (WH - g * ZH)) < o.r + 200) return false;
    return o.x > 40 && o.x < WW - 40 && o.y > 40 && o.y < WH - 40;
  };
  const add = (x, y, rr, force) => {
    const o = { x, y, r: rr };
    if (!ok(o)) return;
    if (!force && ob.some((q) => Math.hypot(q.x - o.x, q.y - o.y) < q.r + o.r + 150)) return;
    o.v = Array.from({ length: 12 }, () => r(0.86, 1.08));
    o.rot = r(0, 6);
    ob.push(o);
  };
  if (lay === 'pasillo') {
    for (let y = 200; y < WH - 100; y += 95) {
      add(r(80, 190), y + r(-20, 20), r(55, 75), 1);
      add(WW - r(80, 190), y + r(-20, 20), r(55, 75), 1);
      if (R() < 0.55) add(r(280, 430), y, r(45, 65), 1);
      if (R() < 0.55) add(WW - r(280, 430), y, r(45, 65), 1);
    }
    for (let k = 0; k < 800 && ob.length < (WH / 95) * 3 + ZN * 5; k++) add(r(650, WW - 650), r(170, WH - 170), r(42, 80));
  } else if (lay === 'laberinto') {
    for (let z = 0; z < ZN; z++) {
      const y0 = WH - (z + 1) * ZH;
      for (const f of [0.38, 0.72]) {
        const y = y0 + ZH * f,
          gap = r(350, WW - 350);
        for (let x = 60; x < WW; x += 100) if (Math.abs(x - gap) > 200) add(x, y + r(-12, 12), r(52, 62), 1);
      }
    }
    for (let k = 0; k < 1200 && ob.length < ZN * 58; k++) add(r(170, WW - 170), r(170, WH - 170), r(42, 80));
  } else if (lay === 'islas') {
    for (let k = 0; k < ZN * 60; k++) {
      const c0 = r(320, WW - 320),
        c1 = r(320, WH - 320);
      if (ob.some((q) => Math.hypot(q.x - c0, q.y - c1) < 520)) continue;
      const m = Math.floor(r(6, 9)),
        R0 = r(150, 220),
        gp = Math.floor(r(0, m));
      for (let i = 0; i < m; i++) {
        if (i === gp) continue;
        const a = (i / m) * 6.28;
        add(c0 + Math.cos(a) * R0, c1 + Math.sin(a) * R0, r(46, 66), 1);
      }
    }
  } else if (lay === 'hielo') {
    for (let k = 0; k < ZN * 600 && ob.length < ZN * 8; k++) {
      const x = r(170, WW - 170),
        y = r(170, WH - 170),
        rr = r(44, 80);
      if (!nearRiver(x, y, rr + 50)) add(x, y, rr);
    }
  } else if (lay === 'cristal') {
    const lisas = zonasLisas(mid);
    for (let k = 0; k < ZN * 600 && ob.length < ZN * 9; k++) {
      const x = r(150, WW - 150),
        y = r(170, WH - 170);
      if (!lisas.some((z) => Math.hypot(z.x - x, z.y - y) < z.rx * 0.8)) add(x, y, r(42, 78));
    }
  } else if (lay === 'caverna') {
    const fuego = fogatas(mid);
    for (let y = 200; y < WH - 100; y += 100) {
      add(r(50, 130), y + r(-15, 15), r(56, 74), 1);
      add(WW - r(50, 130), y + r(-15, 15), r(56, 74), 1);
    }
    const pared = ob.length;
    for (let k = 0; k < ZN * 600 && ob.length < pared + ZN * 8; k++) {
      const x = r(300, WW - 300),
        y = r(170, WH - 170),
        rr = r(44, 84);
      if (!fuego.some((f) => Math.hypot(f.x - x, f.y - y) < rr + 110)) add(x, y, rr);
    }
  } else if (lay === 'puente') {
    for (let k = 0; k < ZN * 600 && ob.length < ZN * 8; k++) {
      const x = r(150, WW - 150),
        y = r(170, WH - 170),
        rr = r(42, 80);
      if (!cercaDeFranja(y, rr + 50)) add(x, y, rr);
    }
  } else if (lay === 'camara') {
    const c = centroArena();
    for (let k = 0; k < 400 && ob.length < 12; k++) {
      const x = r(120, WW - 120),
        y = r(120, WH - 120);
      if (Math.hypot(x - c.x, y - c.y) > 620) add(x, y, r(42, 74));
    }
  } else if (FORMAS[lay]) {
    const F = FORMAS[lay],
      c = centroArena(),
      hileras = F.paredes || 0,
      orilla = hileras ? 170 + 130 * hileras : 150;
    for (let k = 0; k < hileras; k++)
      for (let y = 200; y < WH - 100; y += 100) {
        add(130 * k + r(50, 130), y + r(-15, 15), r(56, 74), 1);
        add(WW - 130 * k - r(50, 130), y + r(-15, 15), r(56, 74), 1);
      }
    const total = ob.length + (F.abierta ? 12 : ZN * F.sueltas);
    for (let k = 0; k < ZN * 600 && ob.length < total; k++) {
      const x = r(orilla, WW - orilla),
        y = r(150, WH - 150);
      if (F.abierta && Math.hypot(x - c.x, y - c.y) <= 620) continue;
      const rr = r(42, 82);
      if (!cercaDeFranja(y, rr + 50) && !nearRiver(x, y, rr + 50)) add(x, y, rr);
    }
  } else if (lay === 'arena') {
    const sp = pvSpots();
    for (let k = 0; k < 60 && ob.length < 22; k++) {
      const x = r(200, WW - 200),
        y = r(200, WH - 200);
      if (sp.some(([a, b]) => Math.hypot(a - x, b - y) < 380)) continue;
      add(x, y, r(42, 78));
    }
  } else if (lay === 'torre') {
    for (let y = 200; y < WH - 100; y += 100) {
      add(r(60, 140), y + r(-10, 10), r(58, 72), 1);
      add(WW - r(60, 140), y + r(-10, 10), r(58, 72), 1);
    }
    for (let z = 0; z < ZN; z++) {
      const y0 = WH - (z + 1) * ZH;
      for (const fy of [0.22, 0.86]) for (const fx of [0.16, 0.84]) add(WW * fx, y0 + ZH * fy, r(44, 52), 1);
    }
  } else if (lay === 'catacumba') {
    for (let y = 200; y < WH - 100; y += 90) {
      add(r(60, 150), y + r(-15, 15), r(60, 80), 1);
      add(WW - r(60, 150), y + r(-15, 15), r(60, 80), 1);
    }
    for (let z = 0; z < ZN; z++) {
      const y0 = WH - (z + 1) * ZH;
      for (const fy of [0.3, 0.62])
        for (const fx of [0.25, 0.42, 0.58, 0.75]) add(WW * fx + r(-30, 30), y0 + ZH * fy + r(-30, 30), r(38, 50), 1);
    }
  } else for (let k = 0; k < ZN * 500 && ob.length < ZN * 9; k++) add(r(170, WW - 170), r(170, WH - 170), r(42, 88));
  return ob;
}
let MAPC = { mid: null, ob: [] };
export function mapOf(mid) {
  if (MAPC.mid !== mid) MAPC = { mid, ob: makeMap(mid) };
  return MAPC.ob;
}
export function pushOut(o, rad, mid) {
  for (const b of mapOf(mid)) {
    const dx = o.x - b.x,
      dy = o.y - b.y,
      d = Math.hypot(dx, dy) || 1e-3,
      m = b.r * 0.97 + rad;
    if (d < m) {
      o.x = b.x + (dx / d) * m;
      o.y = b.y + (dy / d) * m;
    }
  }
}
