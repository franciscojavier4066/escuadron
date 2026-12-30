// La descripción de un objeto a partir de sus estadísticas, con las mismas palabras que el resto del catálogo.
const NOMBRE = {
  atk: ['de ataque'],
  ap: ['de poder de habilidad'],
  hp: ['de vida'],
  sh: ['de escudo'],
  ar: ['de armadura'],
  mr: ['de res. mágica'],
  apen: ['de penetración de armadura'],
  mpen: ['de penetración mágica'],
  as: ['de velocidad de ataque', 1],
  crit: ['de crítico', 1],
  dmg: ['de daño', 1],
  ls: ['de robo de vida', 1],
  cdr: ['de velocidad de habilidades', 1],
  ms: ['de velocidad de movimiento', 1],
  ten: ['de tenacidad', 1],
  ren: ['de energía por segundo', 1],
};
export function describir(s) {
  const partes = Object.entries(s).map(([k, v]) => {
    const [texto, porcentaje] = NOMBRE[k],
      n = Math.abs(porcentaje ? Math.round(v * 1000) / 10 : v);
    return `${v < 0 ? '−' : '+'}${n}${porcentaje ? ' %' : ''} ${texto}`;
  });
  return partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}` : partes[0];
}
