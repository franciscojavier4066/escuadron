// Los meteoritos que pueden caer en una misión (pedido de Francisco): como mucho uno por partida.
//   roca y guardian: su clave en MON · crias: monstruos que salen al pegarle · efecto: lo que hace a quien alcanza al caer
export const METEORITOS = [
  {
    id: 'brasa',
    n: 'Meteorito de brasa',
    art: 'de brasa',
    col: '#ff7a1a',
    roca: 'Mb',
    guardian: 'Gb',
    crias: ['r', 'w', 'b', 'w'],
    efecto: 'fuego',
    d: 'Al caer te deja quemándote.',
  },
  {
    id: 'escarcha',
    n: 'Meteorito de escarcha',
    art: 'de escarcha',
    col: '#7dd3fc',
    roca: 'Me',
    guardian: 'Ge',
    crias: ['f', 'i', 'f'],
    efecto: 'hielo',
    d: 'Al caer te enfría y te vuelve lento.',
  },
  {
    id: 'peste',
    n: 'Meteorito de peste',
    art: 'de peste',
    col: '#a3e635',
    roca: 'Mp',
    guardian: 'Gp',
    crias: ['e', 'z', 'z', 'r'],
    efecto: 'veneno',
    d: 'Al caer te envenena.',
  },
  {
    id: 'tormenta',
    n: 'Meteorito de tormenta',
    art: 'de tormenta',
    col: '#facc15',
    roca: 'Mt',
    guardian: 'Gt',
    crias: ['z', 'h', 'e', 'z'],
    efecto: 'descarga',
    d: 'Al caer te quita la mitad de la energía.',
  },
  {
    id: 'vacio',
    n: 'Meteorito del vacío',
    art: 'del vacío',
    col: '#c084fc',
    roca: 'Mv',
    guardian: 'Gv',
    crias: ['m', 'm', 'k'],
    efecto: 'sin-escudo',
    d: 'Al caer rompe tus escudos antes de golpearte.',
  },
  // `drena`: la vida que quita su zona cura a los enemigos cercanos. `sello`: lo que gana el equipo al romper la roca.
  {
    id: 'carmesi',
    n: 'Meteorito de sangre',
    art: 'de sangre',
    col: '#f43f5e',
    roca: 'Mc',
    guardian: 'Gc',
    crias: ['Xa', 'Xv', 'm'],
    efecto: 'marca',
    drena: 1,
    sello: 1,
    d: 'Al caer te deja la marca sangrienta, y la vida que quita su zona cura a los enemigos. Al romper la roca, todo el equipo gana el Sello de eclipse por 45 s: los enemigos roban la mitad de vida y tú robas 8 % del daño que haces.',
  },
];

export const METEO = {
  prob: 0.35, // probabilidad de que caiga en una partida
  aviso: 3.8, // segundos para salir del círculo
  radio: 360, // zona del impacto
  dano: [0.35, 0.42, 0.5, 0.58], // parte de la vida máxima, por dificultad
  zona: 290, // suelo ardiente alrededor de la roca
  quema: 0.02, // parte de la vida máxima por segundo dentro de esa zona
  cuerpo: 0.5, // los héroes cuerpo a cuerpo reciben esta parte: tienen que entrar para pegarle
  drena: 2, // en el de sangre: cuánto cura a los enemigos cada punto de vida que quita esa zona
  oleadas: [0.85, 0.65, 0.45, 0.25], // con qué vida de la roca sale cada grupo de monstruos
};
