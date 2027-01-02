import { OBJETOS_DE_PAREJA } from './parejas/parejas.js';
import { MON } from '../mundos/monstruos.js';
import { REGENERA_PIEDRA } from './regeneracion.js';

const pct = (v) => `${+(v * 100).toFixed(1)} %`;
// `da`: lo que da la piedra recién conseguida (+0). `sube`: lo que suma cada nivel. `que`: cómo se llama eso en el herrero.
export const GEMS = {
    rf: {
      n: 'Piedra de reflejo',
      c: '#38bdf8',
      da: 0.15,
      sube: 0.01,
      que: 'Daño devuelto',
      d: (v) => `devuelve ${pct(v)} del daño que recibes al enemigo más cercano`,
    },
    ve: {
      n: 'Piedra de veneno',
      c: '#4ade80',
      da: 0.12,
      sube: 0.01,
      que: 'Veneno por segundo',
      d: (v) => `tus ataques básicos envenenan (${pct(v)} de tu ataque por segundo durante 4 s)`,
    },
    fu: { n: 'Piedra de furia', c: '#f97316', da: 0.08, sube: 0.01, que: 'Daño', d: (v) => `+${pct(v)} de daño` },
    vi: { n: 'Piedra de vida', c: '#f43f5e', da: 0.08, sube: 0.01, que: 'Vida máxima', d: (v) => `+${pct(v)} de vida máxima` },
    en: {
      n: 'Piedra de energía',
      c: '#a78bfa',
      da: REGENERA_PIEDRA,
      sube: REGENERA_PIEDRA / 10, // es por segundo: un 1 % más en cada nivel daría energía sin fin
      que: 'Energía por segundo',
      d: (v) => `recuperas ${pct(v)} de tu energía máxima cada segundo`,
    },
  },
  // El orden viaja por la red: las nuevas van al final.
  GK = ['rf', 've', 'fu', 'vi', 'en'],
  GEMLV = 20,
  NIVEL_MAX_PIEDRA = 9,
  // La primera piedra sale bien el 80 % de las veces; cada una más que ya tenga el equipo lo baja (pedido de Francisco).
  EXITO_AL_COLOCAR = { primera: 80, baja: 5 },
  // Sacarla es muy arriesgado: de cada 100 veces, solo estas sale entera (pedido de Francisco).
  EXITO_AL_QUITAR = 30;

// Una piedra se guarda y viaja como un código: 'fu' es la de furia sin mejorar y 'fu3', la de furia +3.
export const codigoPiedra = (k, nivel) => k + (nivel || '');
// Todo lo que se sabe de la piedra de ese código, o null si no existe.
export function piedra(codigo) {
  const [, k, nivel] = /^([a-z]{2})([1-9])?$/.exec(codigo) ?? [],
    G = GEMS[k];
  if (!G) return null;
  const u = +(nivel ?? 0),
    da = G.da + G.sube * u;
  return { codigo, k, nivel: u, n: G.n + (u ? ` +${u}` : ''), c: G.c, que: G.que, da, valor: pct(da), d: G.d(da) };
}
// Los jefes que las sueltan (Dragón, Rey Troll, Señor del Abismo y los jefes mayores de las guaridas) y la suerte de cada jugador, por dificultad.
export const JEFES_CON_PIEDRA = ['D', 'Y', 'A', ...Object.keys(MON).filter((t) => MON[t].mayor)],
  PROB_PIEDRA = [0, 0.35, 0.5, 0.75];
// Qué objetos traen hueco. A las demás piezas de set se les abre con oro (ver perfil/piedras.js).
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
