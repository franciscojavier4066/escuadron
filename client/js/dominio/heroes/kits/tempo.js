// Tempo, soporte del tiempo: repite daño, para proyectiles y acelera al equipo.
export default {
  q: {
    n: 'Aguja temporal',
    cd: 6,
    en: 55,
    prep: 0.15,
    alcance: 560,
    busca: 170,
    eco: 1.5,
    radio: 110,
    lento: 1.5,
    dmg: [1.1, 38, 9],
    d: (a) =>
      `Clavas una aguja en el enemigo más cercano al cursor: lo daña y lo deja lento. A los ${a.eco} s el daño se repite, también en los que tenga pegados.`,
  },
  w: {
    n: 'Burbuja de estasis',
    cd: 13,
    en: 65,
    prep: 0.2,
    alcance: 520,
    radio: 170,
    redonda: 1,
    dura: 3,
    cura: [16, 5],
    apunta: 'aliado',
    d: (a) =>
      `Una burbuja congela ${a.dura} s los proyectiles enemigos que la tocan y al cerrarse los borra. Los pilotos dentro se curan cada segundo.`,
  },
  e: {
    n: 'Acelerar',
    cd: 14,
    en: 70,
    prep: 0.2,
    radio: 420,
    reduce: 2,
    dura: 4,
    d: (a) =>
      `Tú y los aliados cercanos recuperan ${a.reduce} s de sus demás habilidades y atacan 30 % más rápido por ${a.dura} s.`,
  },
  r: {
    n: 'Detener el tiempo',
    cd: 70,
    en: 155,
    prep: 0.35,
    alcance: 700,
    radio: 280,
    redonda: 1,
    dura: 3.5,
    ritmo: 0.2,
    ritmoJefe: 0.6,
    dmg: [0.8, 60, 12],
    d: (a) =>
      `Dañas el área y ahí el tiempo casi se detiene ${a.dura} s: enemigos y proyectiles van 80 % más lentos (los jefes, 40 %). Tu escuadrón se mueve normal.`,
  },
};
