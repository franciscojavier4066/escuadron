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
];

export const METEO = {
  prob: 0.35, // probabilidad de que caiga en una partida
  aviso: 3.4, // segundos para salir del círculo
  radio: 300, // zona del impacto
  dano: [0.35, 0.42, 0.5, 0.58], // parte de la vida máxima, por dificultad
  zona: 240, // suelo ardiente alrededor de la roca
  quema: 0.02, // parte de la vida máxima por segundo dentro de esa zona
  cuerpo: 0.5, // los héroes cuerpo a cuerpo reciben esta parte: tienen que entrar para pegarle
  oleadas: [0.85, 0.65, 0.45, 0.25], // con qué vida de la roca sale cada grupo de monstruos
};
