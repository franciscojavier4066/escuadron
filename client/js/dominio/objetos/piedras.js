import { OBJETOS_DE_PAREJA } from './parejas/parejas.js';
import { REGENERA_PIEDRA } from './regeneracion.js';

export const GEMS = {
    rf: { n: 'Piedra de reflejo', c: '#38bdf8', d: 'devuelve 15 % del daño que recibes al enemigo más cercano' },
    ve: { n: 'Piedra de veneno', c: '#4ade80', d: 'tus ataques básicos envenenan (12 % de tu ataque por segundo durante 4 s)' },
    fu: { n: 'Piedra de furia', c: '#f97316', d: '+8 % de daño' },
    vi: { n: 'Piedra de vida', c: '#f43f5e', d: '+8 % de vida máxima' },
    en: {
      n: 'Piedra de energía',
      c: '#a78bfa',
      d: `recuperas ${REGENERA_PIEDRA * 100} % de tu energía máxima cada segundo`,
    },
  },
  // El orden viaja por la red: las nuevas van al final.
  GK = ['rf', 've', 'fu', 'vi', 'en'],
  GEMLV = 20;
// Los jefes que las sueltan (Dragón, Rey Troll y Señor del Abismo) y la suerte de cada jugador, por dificultad.
export const JEFES_CON_PIEDRA = ['D', 'Y', 'A'],
  PROB_PIEDRA = [0, 0.35, 0.5, 0.75];
// Qué objetos tienen hueco.
export const SOCK = {
  filo: 'arma',
  vamp: 'arma',
  ojo: 'arma',
  corona: 'arma',
  despada: 'arma',
  dbaculo: 'arma',
  dballesta: 'arma',
  nucleo: 'escudo',
  descudo: 'escudo',
  coraza: 'armadura',
  capa: 'armadura',
  darmadura: 'armadura',
  varita: 'arma',
  daga: 'arma',
  hacha: 'arma',
  grimorio: 'arma',
  orbe: 'arma',
  serrada: 'arma',
  cetro: 'arma',
  lanza: 'arma',
  baston: 'arma',
  espadon: 'arma',
  eclipse: 'arma',
  egida: 'escudo',
  malla: 'armadura',
  capav: 'armadura',
  muralla: 'armadura',
  filop: 'arma',
  orbes: 'arma',
  broquel: 'escudo',
  corazav: 'armadura',
  mantoe: 'armadura',
};
// Las armaduras, capas y escudos que hacen pareja con las armas, como los demás de la Tienda.
for (const it of OBJETOS_DE_PAREJA) {
  if (it.escudo) SOCK[it.id] = 'escudo';
  else if (it.tipo === 'armadura' || it.tipo === 'capa') SOCK[it.id] = 'armadura';
}
