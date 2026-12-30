import { PESO } from './peso.js';
import { PRECIO_MUNDO } from './precios.js';
import { TENACIDAD } from './tenacidad.js';

// Objetos con efecto propio de los mundos Cuenca de Peste, Cumbre de Tormenta, Grieta del Vacío y Bastión Carmesí
// (pedido de Francisco). No se venden: caen en su mundo (`mundo`) y los suelta el enemigo especial de su meteorito.
export const ORIGEN = {
  peste: { n: 'Cuenca de Peste', guardian: 'Larva madre', art: 'de peste' },
  tormenta: { n: 'Cumbre de Tormenta', guardian: 'Heraldo del trueno', art: 'de tormenta' },
  vacio: { n: 'Grieta del Vacío', guardian: 'Devorador del vacío', art: 'del vacío' },
  carmesi: { n: 'Bastión Carmesí', guardian: 'Gólem de Obsidiana', art: 'de sangre' },
};

// Valores de cada efecto; lo que hacen está en partida/efectos-objetos.js. El herrero y la calidad no los cambian.
export const EFECTO = {
  botasesp: { veneno: 0.35, charco: 0.5 },
  yelmot: { descarga: 0.5, escudo: 0.1, dura: 3, cada: 10 },
  corazav: { verdadero: 0.2, radio: 170, dano: [60, 12], cada: 8 },
  broquel: { cargas: 5, blancos: 3, radio: 280, dano: [40, 9] },
  filop: { cargas: 3, veneno: 0.06, dura: 4, charco: 0.15 },
  orbes: { area: 1.1, jala: 45 },
  mantoe: { destello: 0.15, cada: 8 },
  guantesv: { cargas: 5, as: 0.04, dura: 3, blancos: 2, radio: 260, dano: 0.35 },
  fajal: { vida: 0.35, radio: 180, veneno: [12, 3], dura: 4, escudo: 0.1, cada: 45, pocion: 1.25 },
  anilloh: { alcance: 1.1, vida: 0.2 },
  relicario: { porEnergia: 0.001, tope: 0.12, conVida: 0.06, dura: 3 },
  // freno: parte del robo de vida enemigo que evita · reduce: parte de cada golpe que no te llega
  cotaesp: { refleja: 0.35, dano: [10, 3], freno: 0.4 },
  yelmop: { freno: 0.15, reduce: 0.04 },
  rodelao: { freno: 0.15, reduce: 0.05 },
};
const E = EFECTO,
  pct = (v) => Math.round(v * 100) + ' %',
  mas = (v) => pct(v - 1);

export const OBJETOS_DE_MUNDO = [
  {
    id: 'botasesp',
    n: 'Botas de Espora Tóxica',
    lv: 12,
    col: '#a3e635',
    mundo: 'peste',
    s: { ms: 0.09, hp: 120 },
    d: `+9 % de velocidad de movimiento y +120 de vida. El veneno te hace ${pct(E.botasesp.veneno)} menos daño y los charcos te frenan la mitad`,
  },
  {
    id: 'yelmot',
    n: 'Yelmo de Tormenta',
    lv: 14,
    col: '#facc15',
    mundo: 'tormenta',
    s: { mr: 30, hp: 160, cdr: 0.06, ms: PESO[0] },
    d: `+30 de res. mágica, +160 de vida, +6 % de velocidad de habilidades y −1 % de velocidad de movimiento. Las descargas te quitan la mitad de energía. Cuando un enemigo te da un crítico, ganas un escudo de ${pct(E.yelmot.escudo)} de tu vida por ${E.yelmot.dura} s (cada ${E.yelmot.cada} s)`,
  },
  {
    id: 'corazav',
    n: 'Coraza de Vacío',
    lv: 14,
    col: '#c084fc',
    mundo: 'vacio',
    s: { ar: 35, hp: 200, ms: PESO[0] },
    d: `+35 de armadura, +200 de vida y −1 % de velocidad de movimiento. Los golpes de daño verdadero te quitan ${pct(E.corazav.verdadero)} menos. Cuando se rompe tu escudo, sueltas un pulso que daña a los enemigos cercanos (cada ${E.corazav.cada} s)`,
  },
  {
    id: 'broquel',
    n: 'Broquel Pararrayos',
    lv: 13,
    col: '#fde047',
    mundo: 'tormenta',
    s: { sh: 170, ar: 15, ms: PESO[0] },
    d: `+170 de escudo, +15 de armadura y −1 % de velocidad de movimiento. Cada golpe que para tu escudo lo carga; con ${E.broquel.cargas} cargas suelta un arco eléctrico a ${E.broquel.blancos} enemigos cercanos`,
  },
  {
    id: 'filop',
    n: 'Filo de Peste',
    lv: 14,
    col: '#84cc16',
    mundo: 'peste',
    s: { atk: 26, as: 0.1 },
    d: `+26 de ataque y +10 % de velocidad de ataque. Tus básicos envenenan: ${pct(E.filop.veneno)} de tu ataque por segundo durante ${E.filop.dura} s, hasta ${E.filop.cargas} cargas. Haces ${pct(E.filop.charco)} más de daño a enemigos dentro de un charco tóxico`,
  },
  {
    id: 'orbes',
    n: 'Orbe de Singularidad',
    lv: 14,
    col: '#a855f7',
    mundo: 'vacio',
    s: { ap: 46, mr: 15 },
    d: `+46 de poder de habilidad y +15 de res. mágica. Tus habilidades de área redonda son ${mas(E.orbes.area)} más grandes y atraen un poco a los enemigos comunes hacia su centro`,
  },
  {
    id: 'mantoe',
    n: 'Manto del Eco Nulo',
    lv: 12,
    col: '#8b5cf6',
    mundo: 'vacio',
    tenMas: 0.08,
    s: { mr: 35, hp: 100, ten: TENACIDAD[0] + 0.08 },
    d: `+35 de res. mágica, +100 de vida y +18 % de tenacidad (8 % más que otras capas). Al esquivar un golpe con Destello o con la runa Esquiva, Destello se recarga ${pct(E.mantoe.destello)} (cada ${E.mantoe.cada} s)`,
  },
  {
    id: 'guantesv',
    n: 'Guanteletes de Voltaje',
    lv: 13,
    col: '#fbbf24',
    mundo: 'tormenta',
    s: { atk: 10, as: 0.12 },
    d: `+10 de ataque y +12 % de velocidad de ataque. Cada básico que acierta suma ${pct(E.guantesv.as)} de velocidad de ataque por ${E.guantesv.dura} s, hasta ${pct(E.guantesv.as * E.guantesv.cargas)}. Cada ${E.guantesv.cargas} básicos, un rayo salta a ${E.guantesv.blancos} enemigos cercanos`,
  },
  {
    id: 'fajal',
    n: 'Faja de Larva',
    lv: 12,
    col: '#bef264',
    mundo: 'peste',
    s: { hp: 200, ar: 12, mr: 12 },
    d: `+200 de vida, +12 de armadura y +12 de res. mágica. Al bajar de ${pct(E.fajal.vida)} de vida sueltas esporas que envenenan y frenan a los enemigos cercanos, y ganas un escudo de ${pct(E.fajal.escudo)} de tu vida (cada ${E.fajal.cada} s). Tus pociones rinden ${mas(E.fajal.pocion)} más`,
  },
  {
    id: 'anilloh',
    n: 'Anillo de Horizonte',
    lv: 13,
    col: '#d8b4fe',
    mundo: 'vacio',
    s: { dmg: 0.05, hp: 130 },
    d: `+5 % de daño y +130 de vida. Los proyectiles de los héroes a distancia llegan ${mas(E.anilloh.alcance)} más lejos. Las habilidades que cuestan vida te quitan ${pct(E.anilloh.vida)} menos`,
  },
  {
    id: 'relicario',
    n: 'Relicario de Ciclón',
    lv: 14,
    col: '#5eead4',
    mundo: 'tormenta',
    s: { cdr: 0.12, hp: 120 },
    d: `+12 % de velocidad de habilidades y +120 de vida. Al gastar energía ganas velocidad de movimiento por ${E.relicario.dura} s: 1 % por cada 10 de energía, hasta ${pct(E.relicario.tope)} (${pct(E.relicario.conVida)} si tu héroe paga con vida)`,
  },
  // El catálogo viaja por la red por su lugar en la lista: los nuevos van siempre al final.
  {
    id: 'cotaesp',
    n: 'Cota de Espinas Carmesí',
    lv: 14,
    col: '#f43f5e',
    mundo: 'carmesi',
    s: { ar: 42, hp: 180, ms: PESO[0] },
    d: `+42 de armadura, +180 de vida y −1 % de velocidad de movimiento. Devuelve al atacante ${pct(E.cotaesp.refleja)} del daño físico que recibes, más ${E.cotaesp.dano[0]} y ${E.cotaesp.dano[1]} por nivel, y los enemigos te roban ${pct(E.cotaesp.freno)} menos de vida`,
  },
  {
    id: 'yelmop',
    n: 'Yelmo del Penitente',
    lv: 13,
    col: '#fda4af',
    mundo: 'carmesi',
    s: { ar: 16, mr: 16, hp: 150, ms: PESO[0] },
    d: `+16 de armadura, +16 de res. mágica, +150 de vida y −1 % de velocidad de movimiento. Recibes ${pct(E.yelmop.reduce)} menos de daño de cada golpe y los enemigos te roban ${pct(E.yelmop.freno)} menos de vida`,
  },
  {
    id: 'rodelao',
    n: 'Rodela de Obsidiana',
    lv: 13,
    col: '#fb7185',
    mundo: 'carmesi',
    s: { sh: 180, ar: 16, ms: PESO[0] },
    d: `+180 de escudo, +16 de armadura y −1 % de velocidad de movimiento. Recibes ${pct(E.rodelao.reduce)} menos de daño de cada golpe y los enemigos te roban ${pct(E.rodelao.freno)} menos de vida`,
  },
].map((it) => ({ ...it, p: PRECIO_MUNDO, nobuy: 1 }));

// De dónde sale, para mostrarlo en la Enciclopedia. `abierto`: si su mundo ya se puede jugar.
export function dondeCae(it, abierto) {
  const O = ORIGEN[it.mundo];
  return `${O.n}${abierto ? '' : ' (próximamente)'} o ${O.guardian}, el enemigo especial del meteorito ${O.art}. No se vende`;
}
