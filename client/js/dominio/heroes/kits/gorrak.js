// Gorrak, tanque de piedra: rompe defensas y mueve la tierra bajo los enemigos.
export default {
  q: {
    n: 'Puño sísmico',
    cd: 7,
    en: 35,
    vida: 0.05,
    prep: 0.2,
    largo: 330,
    ancho: 84,
    rompe: 4,
    dmg: [1.3, 32, 6],
    d: (a) =>
      `Golpeas el suelo y una grieta corre en línea recta. Quiebra la armadura ${a.rompe} s: reciben 20 % más daño físico.`,
  },
  w: {
    n: 'Corteza viva',
    cd: 10,
    en: 40,
    vida: 0.035,
    prep: 0.15,
    dura: 10,
    minimo: 0.04,
    radio: 140,
    dmg: [0.7, 20, 5],
    d: (a) =>
      `Una piedra gira a tu alrededor hasta ${a.dura} s y bloquea por completo el siguiente golpe fuerte. Al romperse, sus trozos dañan a los enemigos cercanos.`,
  },
  e: {
    n: 'Temblor',
    cd: 11,
    en: 50,
    vida: 0.035,
    prep: 0.2,
    radio: 240,
    redonda: 1,
    lento: 2.5,
    jala: 130,
    dmg: [0.6, 20, 4],
    d: (a) => `La tierra se hunde a tu alrededor: arrastra a los enemigos comunes hacia ti y los deja lentos ${a.lento} s.`,
  },
  r: {
    n: 'Avalancha',
    cd: 65,
    en: 100,
    vida: 0.085,
    prep: 0.3,
    aturde: 0.8,
    redonda: 1,
    ondas: [
      { lejos: 120, radio: 135, t: 0.2 },
      { lejos: 290, radio: 155, t: 0.6 },
      { lejos: 480, radio: 175, t: 1 },
    ],
    dmg: [1.5, 110, 15, 3],
    d: (a) =>
      `Tres derrumbes caen uno tras otro hacia el cursor, cada vez más grandes y marcados en el suelo. Cada uno daña y aturde ${a.aturde} s.`,
  },
};
