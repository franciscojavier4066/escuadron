// Lo que un efecto deja para dentro de un momento. Avanza con la partida, así que se detiene con la pausa.
let pendientes = [];
export const luego = (seg, fn) => (seg > 0 ? pendientes.push({ t: seg, fn }) : fn());
export function pasoAgenda(dt) {
  const listos = [];
  pendientes = pendientes.filter((p) => (p.t -= dt) > 0 || !listos.push(p));
  for (const p of listos) p.fn();
}
export const vaciarAgenda = () => (pendientes = []);
