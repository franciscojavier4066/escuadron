// Recorrido de un compañero. Sus posiciones llegan sueltas (unas 20 por segundo) y a destiempo; aquí se guardan con la hora
// en que él las mandó y se muestran un poco después, para que siempre haya una siguiente hacia dónde caminar sin tirones.
// Todos los tiempos van en milisegundos.
const ESPERA_MIN = 60;
const ESPERA_MAX = 300; // con una conexión peor que esto se prefiere un tirón a verlo tan atrasado
const MARGEN = 8;
const SILENCIO = 500; // sin noticias en este tiempo no fue la red: cambió de página o se desconectó
const BRINCO = 400; // más lejos que esto entre dos avisos no caminó: apareció ahí
const OLVIDO = 0.99; // cuánto se recuerda, en cada aviso, la peor demora reciente
const SUBE = 0.25; // la espera cambia poco a poco para que no se note
const BAJA = 0.05;

const mezclar = (a, b, k) => a + (b - a) * k;
function mezclarAngulo(a, b, k) {
  const d = b - a;
  return a + Math.atan2(Math.sin(d), Math.cos(d)) * k;
}

export const crearTrayectoria = () => ({ puntos: [], desfase: 0, espera: ESPERA_MIN, meta: ESPERA_MIN, visto: 0 });

// `llega` es la hora de aquí y `envio` la del compañero; sus relojes no tienen que coincidir.
export function anotarPosicion(T, { llega, envio, x, y, a }) {
  const ultimo = T.puntos.at(-1),
    tardo = llega - envio,
    hueco = ultimo ? envio - ultimo.t : 0;
  if (!ultimo || hueco < 0 || hueco > SILENCIO) {
    T.puntos = ultimo && hueco > 0 ? [{ ...ultimo, t: envio - ESPERA_MIN }] : [];
    T.desfase = tardo;
  } else {
    if (!hueco) return;
    // El aviso más rápido dice la diferencia entre relojes; sube apenas, por si la conexión cambia.
    T.desfase = Math.min(tardo, T.desfase + hueco * 0.002);
    T.meta = Math.max(hueco + tardo - T.desfase + MARGEN, T.meta * OLVIDO);
    T.meta = Math.min(ESPERA_MAX, Math.max(ESPERA_MIN, T.meta));
  }
  T.puntos.push({ t: envio, x, y, a });
}

// Dónde se dibuja ahora. Necesita al menos una posición anotada.
export function posicionEn(T, ahora) {
  const paso = Math.max(0, ahora - T.visto);
  T.visto = ahora;
  T.espera += Math.min(paso * SUBE, Math.max(-paso * BAJA, T.meta - T.espera));
  const t = ahora - T.desfase - T.espera,
    P = T.puntos;
  while (P.length > 1 && P[1].t <= t) P.shift();
  const [p, q] = P;
  if (!q || t <= p.t || Math.hypot(q.x - p.x, q.y - p.y) > BRINCO) return { x: p.x, y: p.y, a: p.a };
  const k = (t - p.t) / (q.t - p.t);
  return { x: mezclar(p.x, q.x, k), y: mezclar(p.y, q.y, k), a: mezclarAngulo(p.a, q.a, k) };
}
