import { WW } from '../../comun/constantes.js';
import { CURM, WH } from '../mapa.js';
import { JEFES, SUBJEFES, TIPOS_METEORITO } from './reserva.js';

// Un mapa con `vigilia` se defiende: un campamento al centro, sus torres alrededor y oleadas que llegan por los flancos.
// Cada mapa cambia lo que quiera de estos valores en mundos/vigilia.js.
export const DEFENSA = {
  campamento: { hp: 5200, r: 92 },
  torre: { hp: 2100, r: 46 },
  porJugador: 0.45, // cuánta vida más tienen por cada héroe extra
  torres: [], // [nombre, x, y] desde el campamento
  flancos: ['norte', 'sur', 'este', 'oeste'], // por dónde se puede atacar en este mapa
  oleadas: [], // ver mundos/vigilia.js
  subjefes: SUBJEFES, // de aquí salen los de cada oleada
  jefes: JEFES,
  meteoritos: TIPOS_METEORITO,
  descanso: 10, // segundos entre oleadas
  primero: 14, // antes de la primera
  cuantos: [10, 6], // enemigos comunes por oleada: base y por héroe
  grupoGrande: 0.2, // vida y daño extra de los de oleada por cada héroe después del tercero
  crece: 0.14, // cuántos más en cada oleada
  juntos: 24, // comunes vivos a la vez; los demás esperan su turno
  grandesJuntos: 3, // subjefes y jefes vivos a la vez
  meteoritosJuntos: 1,
  apoyos: 1, // construcciones enemigas por oleada, desde la segunda
  francosJuntos: 2, // francotiradores vivos a la vez
  vida: { subjefe: 0.5, jefe: 0.4 }, // parte de su vida normal: aquí llegan varios juntos
};
// Cómo se dañan, se reparan y disparan las estructuras.
export const ESTRUCTURA = {
  recibe: 0.4, // parte del daño del monstruo que le entra
  deJefe: 1.1,
  aviso: 8, // segundos entre una alerta de ataque y otra de la misma estructura
  bajoAtaque: 1.5, // segundos que se marca como atacada
  reparar: { cerca: 170, calma: 2.5, torre: 0.05, campamento: 0.025, heroes: 3 }, // parte de la vida por segundo y por héroe
  reconstruir: { segundos: 9, vuelve: 0.4, libre: 280 }, // sin enemigos a esa distancia
  disparo: { alcance: 440, cada: 1, dano: 30 },
};
// A quién atacan los que asedian: a la estructura más cercana, salvo que un héroe se les ponga enfrente.
export const ASEDIO_CAMPO = { heroe: 210, jefe: 480, directos: 3 }; // uno de cada `directos` va derecho al campamento

// Francotiradores que sitian la base desde fuera del alcance de las torres.
export const FRANCOS = {
  puesto: [820, 1100], // distancia al campamento
  torre: 500, // y a cualquier torre
  separados: 260,
  cambia: 180, // cuánto se mueve, al menos, después de disparar
  estructura: 1.6, // cuánto más daño le hace su bala a una estructura
  entre: 4, // segundos entre la llegada de uno y otro
};

// La roca de aquí no se abre al bajar de vida: llama enemigos sin parar hasta que la rompen.
export const PERSISTENTE = {
  cada: 7, // segundos entre un grupo y otro
  primero: 4,
  grupo: [2, 0.5], // enemigos por grupo: base y por héroe
  vivos: 6, // de los suyos a la vez
  tope: 34, // monstruos en todo el mapa para que siga llamando
  guardian: 1.6, // segundos después del golpe
  entre: 7, // segundos entre un meteorito y otro de la misma oleada
  lejos: [640, 980], // del campamento
  separados: 560, // de otro meteorito
  torre: 330, // de una torre
  repara: 0.18, // parte de la vida que devuelve a cada estructura en pie
  oro: 60,
  premios: { pasiva: 0.4, objeto: 0.3 }, // lo que falta para 1 es reparación y oro
};

// La horda que llega con cada oleada: todos los enemigos pequeños de las demás misiones, por turnos.
export const HORDA_VIGILIA = {
  tipos: 3, // cuántos tipos distintos trae cada oleada
  cuantos: [6, 3], // base y por héroe
  crece: 0.1, // cuántos más en cada oleada
  juntos: [8, 3], // vivos a la vez: base y por héroe
  asedian: 2, // uno de cada tantos va por las estructuras; los demás, por los héroes
};
// Las construcciones que levantan los enemigos en los flancos.
export const APOYOS_ENEMIGOS = { desde: 2, juntos: 2, entre: 6, lejos: [720, 980] };

export const centroVigilia = () => ({ x: WW / 2, y: WH / 2 });
export const FLANCOS = ['norte', 'este', 'sur', 'oeste'];
// En qué flanco está un punto, visto desde el campamento.
export function flancoDe(x, y) {
  const c = centroVigilia(),
    dx = x - c.x,
    dy = y - c.y;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'este' : 'oeste';
  return dy > 0 ? 'sur' : 'norte';
}
// El campamento es siempre la primera. No viajan por la red: cada pantalla las sabe por el mapa.
export function estructurasDelMapa(V = CURM.vigilia) {
  if (!V) return [];
  const c = centroVigilia();
  return [
    { n: 'Campamento', campamento: 1, x: c.x, y: c.y, ...V.campamento },
    ...V.torres.map(([n, dx, dy]) => ({ n, campamento: 0, x: c.x + dx, y: c.y + dy, ...V.torre })),
  ];
}
// Las rocas del mapa no tapan el campamento, sus torres ni el camino entre ellos.
export const estorbaDefensa = (o) =>
  estructurasDelMapa().some((e) => Math.hypot(e.x - o.x, e.y - o.y) < o.r + (e.campamento ? 430 : 190));
