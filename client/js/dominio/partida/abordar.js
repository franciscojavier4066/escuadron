import { pushOut } from '../mundos/mapa.js';
import { ht } from './estado.js';

// Subir a la nave de extracción. Donde hay herrero (la Torre del Abismo) nadie sube sin confirmarlo: el jefe cae justo
// donde aterriza la nave y, si se subiera solo por estar ahí, ya no se podría mejorar nada.
export const ATERRIZA = 2; // segundos que tarda en bajar; antes de eso el reloj de la nave va en negativo
const LLEGA_TORRE = 5; // segundos desde que cae el jefe hasta que se puede subir en la Torre
const PUERTA = { abajo: 130, radio: 120 };
// Ya con todos a bordo espera un poco, por si alguien subió sin querer o prefiere el portal. A quien se baja le quedan al
// menos `margen` segundos, pero solo la primera vez: así nadie retiene la nave sin fin.
export const DESPEGUE = { espera: 5, margen: 20 };

// Con qué empieza el reloj de la nave al caer el jefe.
export const relojInicial = (torre) => (torre ? ATERRIZA - LLEGA_TORRE : 0);

// Segundos del reloj en los que la nave se va sola. Con herrero y un solo jugador espera sin límite: nadie más la necesita.
export function limiteDeNave({ herrero, portal, jugadores }) {
  if (herrero) return jugadores > 1 ? 180 : Infinity;
  return portal ? 34 : 24;
}
export const enLaPuerta = (nave, { x, y }) => Math.hypot(x - nave.x, y - (nave.y + PUERTA.abajo)) < PUERTA.radio;

const limiteAhora = (h) => limiteDeNave({ herrero: h.sm, portal: h.pt, jugadores: h.pl.filter((P) => !P.left).length });
// Segundos para que despegue; Infinity si espera a que alguien suba.
export function faltaParaDespegar(h) {
  const { t, listos } = h.ex,
    porTiempo = limiteAhora(h) - t;
  return listos > 0 ? Math.min(porTiempo, DESPEGUE.espera - listos) : porTiempo;
}
// Dónde queda quien se baja: fuera del círculo, del lado del portal si lo hay. Si ahí hay una roca que lo regresaría a
// la puerta (y subiría otra vez sin querer), se prueba alrededor y luego más lejos.
export function puntoDeBajada(nave, portal, mid) {
  const preferido = portal ? 0 : Math.PI / 2;
  let punto;
  for (let k = 0; k < 64; k++) {
    const n = k % 16,
      lejos = 150 + 50 * Math.floor(k / 16),
      giro = preferido + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * (Math.PI / 8);
    punto = { x: nave.x + Math.cos(giro) * lejos, y: nave.y + PUERTA.abajo + Math.sin(giro) * lejos };
    for (let paso = 0; paso < 8; paso++) pushOut(punto, 16, mid); // entre rocas pegadas una lo empuja contra la otra
    if (!enLaPuerta(nave, punto)) break;
  }
  return punto;
}

const puedeSubir = (e, P) => e.t > ATERRIZA && !e.go && !P.dead && !P.left && !P.bd && enLaPuerta(e, P);
export function abordar(h, P) {
  if (!h.ex || !puedeSubir(h.ex, P)) return;
  P.bd = 1;
  ht(P.x, P.y - 30, 0, 26);
}
export function bajar(h, P) {
  const e = h.ex;
  if (!e || e.go || !P.bd) return;
  Object.assign(P, { bd: 0 }, puntoDeBajada(e, h.pt, h.mid));
  if (!P.yaBajo) e.t = Math.min(e.t, limiteAhora(h) - DESPEGUE.margen);
  P.yaBajo = 1;
  e.listos = 0;
}
