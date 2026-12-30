// Cómo se llama y se escribe cada estadística de un objeto. Lo comparten Equipo y el herrero.
// [nombre, es porcentaje, decimales]
export const ESTADISTICAS = {
  hp: ['Vida'],
  atk: ['Ataque'],
  ar: ['Armadura'],
  mr: ['Res. mágica'],
  sh: ['Escudo'],
  crit: ['Crítico', 1],
  dmg: ['Daño', 1],
  ls: ['Robo de vida', 1],
  cdr: ['Vel. de habilidades', 1],
  jump: ['Recarga del destello', 1],
  ap: ['Poder de habilidad'],
  mpen: ['Pen. mágica'],
  apen: ['Pen. de armadura'],
  ms: ['Vel. de movimiento', 1],
  as: ['Vel. de ataque', 1],
  ten: ['Tenacidad', 1],
  ren: ['Energía por segundo', 1, 1],
};
// Con un decimal como mucho: «+19.3», «+8.6 %», «−4 %».
export function textoEstadistica(k, v) {
  const pct = ESTADISTICAS[k]?.[1],
    n = +(Math.abs(v) * (pct ? 100 : 1)).toFixed(1);
  return `${v < 0 ? '−' : '+'}${n}${pct ? ' %' : ''}`;
}
