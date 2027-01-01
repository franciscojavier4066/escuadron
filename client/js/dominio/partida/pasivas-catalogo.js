// Dentro de la partida se llevan hasta 4 (más si traes más de 2 compradas) y con el «?» suben hasta el nivel III. Los niveles IV y V solo se compran en el menú.
export const ESPACIOS_PASIVAS = 4,
  LLEVAR_GRATIS = 2, // compradas con las que se empieza la misión; los demás espacios se compran
  LLEVAR_MAXIMO = 5,
  NIVEL_PARTIDA = 3,
  NIVEL_MAXIMO = 5,
  ROMANO = ['', 'I', 'II', 'III', 'IV', 'V'];
// Probabilidad de que suelte un «?» un monstruo normal y un subjefe (las hordas lo dan por caídos, en mundos/hordas.js).
export const PROB_PASIVA = 0.02,
  PROB_PASIVA_SUBJEFE = 0.8;
// Llevar más compradas no quita lugar a las del «?»: siempre quedan al menos 2 espacios para encontrarlas.
export const espaciosEnPartida = (traidas) => ESPACIOS_PASIVAS + Math.max(0, traidas - LLEVAR_GRATIS);
// Fuerza de cada nivel: multiplica el daño, la curación o el escudo de la pasiva. Es lo único que crece al subir:
// el nivel V vale 55 % más que el I (tope pedido por Francisco), así que ni el ritmo ni la cantidad cambian con el nivel.
export const FUERZA = [0, 1, 1.14, 1.28, 1.41, 1.55];
// Daño base de todas las pasivas: fijo, por nivel del héroe y parte de su ataque y poder de habilidad.
export const BASE_PASIVA = { fijo: 8, porNivel: 4, ataque: 0.25 };
export const danoBase = (nivel, S) =>
  BASE_PASIVA.fijo + BASE_PASIVA.porNivel * nivel + BASE_PASIVA.ataque * (S.atk + (S.ap || 0));
export const RITMO = { bola: 2, chispa: 2.5, rayos: 2, cuchillas: 2 }; // segundos entre bolas y chispas, y cuántos rayos y cuchillas
// Parte del daño base que da una combinación por cada punto de fuerza de sus dos pasivas.
export const FUERZA_COMBO = 0.45;
// Oro extra que da cada nivel del Imán.
export const IMAN_ORO = 0.1;
// Pasivas del «?» y sus combinaciones. El orden es el que viaja por la red; `id` es lo que se guarda en el perfil. Las nuevas van al final.
export const SVP = [
  { id: 'rastro', n: 'Rastro tóxico', c: '#84cc16', d: 'Dejas charcos que envenenan a los enemigos que los pisan.' },
  { id: 'bola', n: 'Bola de fuego', c: '#ff7a1a', d: 'Lanza sola una bola de fuego al enemigo más cercano y lo quema.' },
  { id: 'hielo', n: 'Fragmento de hielo', c: '#7dd3fc', d: 'Dispara hielo al enemigo más cercano: daña y ralentiza.' },
  { id: 'chispa', n: 'Chispa loca', c: '#facc15', d: 'Caen rayos sobre enemigos al azar cerca de ti.' },
  { id: 'cuchillas', n: 'Cuchillas orbitales', c: '#e2e8f0', d: 'Cuchillas que giran a tu alrededor y cortan a quien tocan.' },
  { id: 'espinas', n: 'Espinas', c: '#a8a29e', d: 'Los enemigos pegados a ti reciben daño sin parar.' },
  { id: 'iman', n: 'Imán', c: '#f472b6', d: 'Recoges oro, mejoras y "?" desde más lejos y ganas más oro.' },
  { id: 'corazon', n: 'Corazón', c: '#f43f5e', d: 'Regeneras vida cada segundo.' },
  {
    id: 'onda',
    n: 'Onda de choque',
    c: '#c084fc',
    d: 'Una onda sale de ti, golpea a todos los que te rodean y los aturde un instante.',
  },
  {
    id: 'estrella',
    n: 'Estrella fugaz',
    c: '#fde68a',
    d: 'Cae una estrella donde hay más enemigos juntos y daña a todo el grupo.',
  },
  { id: 'drenaje', n: 'Drenaje vital', c: '#ef4444', d: 'Absorbes vida de los 3 enemigos más cercanos: los dañas y te curas.' },
  { id: 'luz', n: 'Escudo de luz', c: '#60a5fa', d: 'Cada 9 segundos te cubre un escudo que absorbe daño.' },
  // Desde aquí no atacan solas: sus números están en refuerzos/catalogo.js y pacto.js.
  { id: 'eco', n: 'Eco de Impacto', c: '#fb7185', d: 'Cada 4.º ataque básico que acierta suelta una onda que golpea alrededor.' },
  { id: 'filo', n: 'Filo Ejecutor', c: '#f87171', d: 'Haces más daño a los enemigos con menos de 35 % de vida.' },
  { id: 'cadencia', n: 'Cadencia Ágil', c: '#fcd34d', d: 'Atacas más seguido y tus proyectiles básicos vuelan más rápido.' },
  {
    id: 'rebote',
    n: 'Rebote Elemental',
    c: '#a78bfa',
    d: 'Tus básicos y habilidades que dan a un solo enemigo saltan a otro cercano con menos daño.',
  },
  {
    id: 'piel',
    n: 'Piel de Espinas',
    c: '#4ade80',
    d: 'Devuelves parte del daño que recibes y los enemigos te roban menos vida.',
  },
  {
    id: 'aislante',
    n: 'Sello Aislante',
    c: '#2dd4bf',
    d: 'El veneno, el fuego y los suelos dañinos te hieren menos, y la tormenta te quita menos energía.',
  },
  {
    id: 'reserva',
    n: 'Coraza de Reserva',
    c: '#93c5fd',
    d: 'Al bajar de 30 % de vida te cubre un escudo breve. Se recarga en 30 segundos.',
  },
  {
    id: 'firme',
    n: 'Paso Firme',
    c: '#d6a36a',
    d: 'La lentitud y el congelado te duran menos, y los empujones te mueven menos.',
  },
  {
    id: 'brisa',
    n: 'Brisa de Destello',
    c: '#67e8f9',
    d: 'El destello se recarga antes y corres más durante 2 segundos al usarlo.',
  },
  {
    id: 'mana',
    n: 'Maná Fluido',
    c: '#818cf8',
    d: 'Recuperas energía al eliminar enemigos y mucha más al romper meteoritos. Si pagas con vida, te curas.',
  },
  {
    id: 'cazador',
    n: 'Ojo de Cazador',
    c: '#fbbf24',
    d: 'Tus ataques a distancia llegan más lejos y ves dónde hay jefes y francotiradores fuera de la pantalla.',
  },
  {
    id: 'pulso',
    n: 'Pulso de Vigilia',
    c: '#86efac',
    d: 'Tú y tus aliados cercanos reciben más curación y escudo; solo, la mitad. En el Bastión reparas más rápido.',
  },
  {
    id: 'pacto',
    n: 'Pacto de Sangre',
    c: '#ff3b5c',
    d: 'Salen más enemigos y pegan mucho más a todo el equipo. A cambio, todos ganan más oro y caen más objetos.',
    riesgo: 1,
  },
  {
    id: 'retorno',
    n: 'Retorno Veloz',
    c: '#f0abfc',
    d: 'En equipo, tardas menos en volver cuando caes: si te reviven y también si vuelves solo.',
    equipo: 1, // solo sirve con compañeros: sin ellos el «?» no la ofrece
  },
  {
    id: 'rastreador',
    n: 'Flecha Rastreadora',
    c: '#a3ff5c',
    d: 'Una flecha te lleva a los «?» y al botín que caen para ti. Al elegir, ves qué pasiva combina con las tuyas.',
  },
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
