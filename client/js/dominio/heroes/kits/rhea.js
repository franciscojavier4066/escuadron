// Rhea, tiradora de precisión: líneas largas, trampas y golpes desde el cielo.
export default {
  q: {
    n: 'Tiro perforante',
    cd: 5,
    en: 40,
    prep: 0.15,
    largo: 680,
    ancho: 36,
    crece: 0.2,
    tope: 1,
    dmg: [1.35, 36, 8],
    d: (a) =>
      `Una flecha atraviesa a todos en línea recta. Hace ${a.crece * 100} % más de daño por cada enemigo que ya cruzó, hasta el doble.`,
  },
  w: {
    n: 'Trampa de red',
    cd: 11,
    en: 55,
    prep: 0.2,
    alcance: 520,
    radio: 120,
    toca: 46,
    dura: 12,
    aturde: 2,
    maximo: 2,
    dmg: [0.8, 30, 6],
    d: (a) =>
      `Dejas una trampa ${a.dura} s. Cuando un enemigo la pisa, la red atrapa a los que estén cerca y no se mueven por ${a.aturde} s. Puedes tener ${a.maximo}.`,
  },
  e: {
    n: 'Paso lateral',
    cd: 8,
    en: 45,
    prep: 0.15,
    dura: 4,
    extra: 1.2,
    salto: { hacia: 'lado', alcance: 170, v: 1100 },
    d: (a) =>
      `Te deslizas a un lado y esquivas lo que venga. Tu siguiente ataque básico (${a.dura} s) hace ${a.extra * 100} % más de daño.`,
  },
  r: {
    n: 'Bombardeo orbital',
    cd: 55,
    en: 140,
    prep: 0.25,
    alcance: 900,
    redonda: 1,
    rayos: [
      { lejos: 0, radio: 190, t: 0.45 },
      { lejos: 130, radio: 190, t: 0.8 },
      { lejos: -130, radio: 190, t: 1.15 },
    ],
    dmg: [1.6, 110, 12, 3],
    d: 'Marcas tres círculos en el cursor y un haz del cielo cae en cada uno, uno tras otro. En el centro golpean los tres.',
  },
};
