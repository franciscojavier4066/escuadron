// Pasivas del «?» y sus combinaciones. El orden es el que viaja por la red; `id` es lo que se guarda en el perfil.
export const SVP = [
  { n: 'Rastro tóxico', c: '#84cc16', d: 'Dejas charcos que envenenan a los enemigos que los pisan.' },
  { n: 'Bola de fuego', c: '#ff7a1a', d: 'Lanza sola una bola de fuego al enemigo más cercano y lo quema.' },
  { n: 'Fragmento de hielo', c: '#7dd3fc', d: 'Dispara hielo al enemigo más cercano: daña y ralentiza.' },
  { n: 'Chispa loca', c: '#facc15', d: 'Caen rayos sobre enemigos al azar cerca de ti.' },
  { n: 'Cuchillas orbitales', c: '#e2e8f0', d: 'Cuchillas que giran a tu alrededor y cortan a quien tocan.' },
  { n: 'Espinas', c: '#a8a29e', d: 'Los enemigos pegados a ti reciben daño sin parar.' },
  { n: 'Imán', c: '#f472b6', d: 'Recoges oro, mejoras y "?" desde más lejos y ganas más oro.' },
  { n: 'Corazón', c: '#f43f5e', d: 'Regeneras vida cada segundo.' },
];
export const SVE = [
  {
    a: 1,
    b: 0,
    id: 'peste',
    n: 'Peste ardiente',
    c: '#a3e635',
    d: 'Charcos de fuego verde más grandes que queman y envenenan; tus bolas de fuego dejan un charco al estallar.',
  },
  {
    a: 2,
    b: 3,
    id: 'glacial',
    n: 'Tormenta glacial',
    c: '#38bdf8',
    d: 'Rayos de hielo sobre 5 enemigos: mucho daño, ralentizan y cada tercer rayo congela.',
  },
  {
    a: 1,
    b: 4,
    id: 'solar',
    n: 'Anillo solar',
    c: '#fb923c',
    d: 'Seis llamas giran a tu alrededor, más lejos y más rápido: cortan y queman.',
  },
  {
    a: 0,
    b: 5,
    id: 'coraza',
    n: 'Coraza venenosa',
    c: '#65a30d',
    d: 'Aura tóxica: quien se acerque recibe daño y queda envenenado.',
  },
];
