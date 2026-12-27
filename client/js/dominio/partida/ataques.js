import { WW } from '../comun/constantes.js';
import { clamp, rnd } from '../comun/util.js';
import { WH, gateY } from '../mundos/mapa.js';
import { spawnMon } from './grupos.js';

// Ataques que comparten los enemigos especiales de los meteoritos, los subjefes y los jefes de los mundos.
// Cada uno es una función (h, m, T, live): partida, monstruo, su objetivo y los héroes vivos.
// `mas`: efectos extra (ps veneno, sl hielo, fire fuego, tr daño verdadero, el élite, toxico deja un charco,
// desc quita energía, rayo cae como un rayo, emp empuja,
// rompe quita el escudo, marca deja la marca sangrienta, vamp roba más vida, vacio deja una zona de vacío, tipo con qué se dibuja el proyectil).
export const area = (h, m, x, y, r, t, dano, mas) => h.aw.push({ x, y, r, t, m: t, dmg: m.dmg * dano, el: 0, de: m, ...mas });
const bala = (h, m, a, v, dano, mas) =>
  h.ep.push({ x: m.x, y: m.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 2.6, dmg: m.dmg * dano, el: 0, de: m, ...mas });

// Golpe alrededor suyo.
export const pisoton =
  (mas, r = 170, t = 0.95) =>
  (h, m) =>
    area(h, m, m.x, m.y, r, t, 1, mas);
// Una zona sobre cada héroe.
export const lluvia = (r, mas) => (h, m, T, live) => {
  for (const P of live) area(h, m, P.x + rnd(-40, 40), P.y + rnd(-40, 40), r, 1.15, 0.8, mas);
};
export const abanico = (n, mas) => (h, m, T) => {
  const a0 = Math.atan2(T.y - m.y, T.x - m.x);
  for (let k = 0; k < n; k++) bala(h, m, a0 + (k - (n - 1) / 2) * 0.2, 280, 0.45, mas);
};
export const anillo = (n, mas) => (h, m) => {
  for (let k = 0; k < n; k++) bala(h, m, h.t + (k / n) * 6.283, 220, 0.4, mas);
};
// Zonas en fila desde el monstruo hacia su objetivo; cada una revienta un poco después que la anterior.
export const fila = (n, r, mas) => (h, m, T) => {
  const a = Math.atan2(T.y - m.y, T.x - m.x);
  for (let k = 0; k < n; k++) {
    const d = m.r + r * (0.6 + k * 1.5);
    area(h, m, m.x + Math.cos(a) * d, m.y + Math.sin(a) * d, r, 0.75 + k * 0.14, 0.85, mas);
  }
};
// Llama a unos pocos monstruos, si no tiene ya bastantes.
export const crias = (t, n) => (h, m) => {
  if (h.mons.filter((q) => q.hof === m.id && q.hp > 0).length >= n * 2) return;
  for (let k = 0; k < n; k++) {
    spawnMon(t);
    const q = h.mons[h.mons.length - 1],
      a = (k / n) * 6.283;
    q.x = clamp(m.x + Math.cos(a) * 80, 30, WW - 30);
    q.y = clamp(m.y + Math.sin(a) * 80, Math.max(30, gateY(h.gz) + 30), WH - 30);
    q.hof = m.id;
    if (m.furia) q.furia = 2; // tampoco dan nada, pero no cuentan como subjefes
  }
};
// Marca el suelo y un momento después aparece ahí.
export const relampago = (h, m, T) => {
  const x = clamp(T.x, m.r, WW - m.r),
    y = clamp(T.y, Math.max(m.r, gateY(h.gz) + m.r), WH - m.r);
  area(h, m, x, y, 130, 0.9, 0.9);
  m.ir = { x, y, t: 0.9 };
};

// Se eleva `dura` segundos: arriba no recibe daño y repite `ataque` cada tanto. Al bajar golpea donde cae.
export const vuelo = (dura, cada, ataque) => (h, m) => {
  m.fly = dura;
  m.cd = dura + 0.6;
  m.vue = { sig: 0.3, cada, ataque };
};
function enVuelo(h, m, T, live, dt) {
  m.fly -= dt;
  m.vue.sig -= dt;
  if (m.fly <= 0) area(h, m, m.x, m.y, 230, 1, 1, { el: 1 });
  else if (m.vue.sig <= 0) {
    m.vue.sig = m.vue.cada;
    m.vue.ataque(h, m, T, live);
  }
}

// Alterna los ataques de la lista; `cada` son los segundos entre uno y otro.
// Por debajo de media vida se enfurece: ataca más seguido y suma los de `furia`.
export function alternarAtaques(h, m, T, live, dt, { cada, lista, furia }) {
  if (m.fly > 0) return enVuelo(h, m, T, live, dt);
  if (m.ir) {
    m.ir.t -= dt;
    if (m.ir.t <= 0) {
      m.x = m.ir.x;
      m.y = m.ir.y;
      m.ir = null;
    }
  }
  if (m.hp < m.mh * 0.5) m.ph2 = 1;
  m.at = (m.at ?? 1.5) - dt;
  if (m.at > 0 || Math.hypot(T.x - m.x, T.y - m.y) > 620) return;
  const L = m.ph2 && furia ? [...lista, ...furia] : lista;
  m.at = cada * (m.ph2 ? 0.8 : 1);
  m.na = (m.na || 0) + 1;
  L[m.na % L.length](h, m, T, live);
}
