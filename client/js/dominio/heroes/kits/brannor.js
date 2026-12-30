// Brannor, luchador de fuego y acero: pelea en el centro del grupo y lo sostiene con su estandarte.
export default {
  q: {
    n: 'Tajo giratorio',
    cd: 6,
    en: 40,
    prep: 0.15,
    radio: 118,
    gira: 0.42,
    sangra: 3,
    dmg: [1.5, 45, 9],
    d: (a) => `Giras con tu hacha 360° y golpeas a cada enemigo que toca la hoja. Los deja con un sangrado leve ${a.sangra} s.`,
  },
  w: {
    n: 'Estandarte de guerra',
    cd: 13,
    en: 65,
    prep: 0.25,
    radio: 230,
    dura: 6,
    dano: 0.2,
    tenacidad: 0.4,
    cura: 0.1,
    d: (a) =>
      `Clavas un estandarte ${a.dura} s y te curas ${a.cura * 100} %. Los aliados dentro de su círculo hacen +${a.dano * 100} % de daño y la lentitud y el congelado les duran ${a.tenacidad * 100} % menos.`,
  },
  e: {
    n: 'Embestida de yunque',
    cd: 9,
    en: 50,
    prep: 0.15,
    radio: 130,
    redonda: 1,
    aturde: 1,
    salto: { hacia: 'cursor', alcance: 300, v: 1100 },
    dmg: [1.1, 30, 6],
    d: (a) =>
      `Das un salto corto hacia el cursor y caes como un yunque: dañas y aturdes ${a.aturde} s a los que estén donde caes.`,
  },
  r: {
    n: 'Furia del titán',
    cd: 50,
    en: 125,
    prep: 0.35,
    radio: 170,
    largo: 430,
    ancho: 110,
    aturde: 1.5,
    dmg: [3, 180, 25],
    d: (a) =>
      `Golpeas el suelo: el centro estalla y salen cuatro ondas sísmicas en cruz. Hace mucho daño y aturde ${a.aturde} s a quien alcance.`,
  },
};
