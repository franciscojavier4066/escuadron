import { rnd } from '../../comun/util.js';
import { FRANCO } from '../../mundos/francotiradores.js';
import { CURM, WH } from '../../mundos/mapa.js';
import { tapado } from '../../mundos/obstaculos.js';
import { seParaEn } from '../../mundos/puestos-de-tiro.js';
import { FRANCOS, centroVigilia, estructurasDelMapa, flancoDe } from '../../mundos/vigilia/defensa.js';
import { enPie } from './estructuras.js';

// Los francotiradores que sitian el bastión: se apostan en un flanco, fuera del alcance de las torres, y no se acercan.
// Le tiran al héroe que vean y, si no ven a ninguno, a una estructura: hay que salir por ellos y volver.
const INTENTOS = 120;
const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const deSitio = (h) => h.mons.filter((m) => m.sitio && m.hp > 0);
export const cabeOtroFranco = (h) => deSitio(h).length < CURM.vigilia.francosJuntos;

// La estructura más cercana a la que le puede dar desde `p`.
export const estructuraATiro = (h, p) =>
  enPie(h)
    .filter((e) => lejos(p, e) < FRANCO.alcance && !tapado(p.x, p.y, e.x, e.y, h.mid))
    .reduce((a, e) => (!a || lejos(p, e) < lejos(p, a) ? e : a), null);

const ANGULO = { este: 0, sur: Math.PI / 2, oeste: Math.PI, norte: -Math.PI / 2 };
// Un puesto en su flanco, separado de los demás. Si no encuentra uno ideal se conforma con uno donde se pueda parar.
export function puestoDeSitio(h, m) {
  const c = centroVigilia(),
    torres = estructurasDelMapa().filter((e) => !e.campamento),
    otros = deSitio(h).filter((q) => q !== m && q.puesto);
  for (let k = 0; k < INTENTOS; k++) {
    const a = ANGULO[m.sitio] + rnd(-0.75, 0.75),
      d = rnd(...FRANCOS.puesto),
      p = { x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d };
    if (p.y < 60 || p.y > WH - 60 || flancoDe(p.x, p.y) !== m.sitio || !seParaEn(p, h.mid)) continue;
    if (torres.some((e) => lejos(p, e) < FRANCOS.torre)) continue;
    if (k > INTENTOS * 0.8) return p;
    if (!estructuraATiro(h, p) || otros.some((q) => lejos(q.puesto, p) < FRANCOS.separados)) continue;
    if (k < INTENTOS * 0.5 && lejos(m, p) < FRANCOS.cambia) continue;
    return p;
  }
  return m.puesto || { x: m.x, y: m.y };
}
// Convierte a un recién llegado en francotirador de sitio. `flanco`: por dónde llegó y donde se queda.
export function apostar(h, m, flanco) {
  Object.assign(m, { sitio: flanco, zona: 0, estado: 'MOVE', et: 0 });
  m.puesto = puestoDeSitio(h, m);
}
// Cómo le pega su bala a una estructura. `largo` es lo que se dibuja; `vuelo` pasa del centro, porque en cada paso la bala
// avanza más que el radio de una torre y, si se acabara justo ahí, a veces no la tocaría.
export const balaASitio = (m, e) => ({ est: e, dmg: m.dmg * FRANCOS.estructura, largo: lejos(m, e), vuelo: lejos(m, e) + e.r });
export const esEstructura = (o) => o.campamento != null;
