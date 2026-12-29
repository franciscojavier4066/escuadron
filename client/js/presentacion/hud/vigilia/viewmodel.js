import { METEORITOS } from '../../../dominio/mundos/meteoritos.js';
import { MON } from '../../../dominio/mundos/monstruos.js';
import { FLANCOS } from '../../../dominio/mundos/vigilia/defensa.js';
import { PREMIOS } from '../../../dominio/partida/vigilia/premios.js';

// Prepara lo que se muestra del Bastión de la Vigilia. Recibe lo que da `leerVigilia` y no toca la pantalla.
const cuantos = (n, uno, varios) => (n ? [`${n} ${n === 1 ? uno : varios}`] : []);
const juntar = (partes) => partes.join(', ').replace(/, ([^,]*)$/, ' y $1');
const porDonde = (flancos) => (flancos.length === 4 ? 'por todos lados' : `por ${juntar(flancos.map((f) => 'el ' + f))}`);
export const textoTrae = ({ subjefes, jefes, meteoritos, francos = 0 }) =>
  juntar([
    ...cuantos(jefes, 'jefe', 'jefes'),
    ...cuantos(subjefes, 'subjefe', 'subjefes'),
    ...cuantos(meteoritos, 'meteorito', 'meteoritos'),
    ...cuantos(francos, 'francotirador', 'francotiradores'),
  ]);

// Lo de arriba: qué oleada va, o por dónde viene la que sigue y qué trae.
export function tareaVigilia(V) {
  const trae = textoTrae(V.trae);
  if (V.descanso) return `Oleada ${V.ola + 1} de ${V.total} ${porDonde(V.flancos)}${trae ? ` · ${trae}` : ''}`;
  if (V.ola === V.total && !V.segundos) return `Oleada final: aguanten hasta que lleguen todos los jefes · quedan ${V.quedan}`;
  return `Oleada ${V.ola} de ${V.total} · quedan ${V.quedan} · Defiende el campamento`;
}

const SIGLAS = { norte: 'N', noreste: 'NE', este: 'E', sureste: 'SE', sur: 'S', suroeste: 'SO', oeste: 'O', noroeste: 'NO' };
const sigla = (e) => (e.campamento ? 'Campamento' : SIGLAS[e.n.replace('Torre ', '')] || e.n);
const POCA = 35;
const estado = (e) => (e.caida ? 'caida' : e.atacada ? 'atacada' : e.repara ? 'repara' : e.vida <= POCA ? 'poca' : '');
// El panel con las barras del campamento, las torres y los meteoritos en el mapa.
export function vistaDefensa(V) {
  if (!V || V.fin) return null;
  return {
    estructuras: V.estructuras.map((e) => ({
      n: e.n,
      sigla: sigla(e),
      campamento: !!e.campamento,
      ancho: e.caida ? e.obra : e.vida,
      texto: e.caida ? (e.obra ? `obra ${e.obra} %` : 'caída') : `${e.vida} %`,
      estado: estado(e),
    })),
    meteoritos: V.meteoritos.map((m) => ({
      n: METEORITOS[m.tipo].n,
      col: m.col,
      ancho: m.avance,
      cae: m.cae,
      flanco: m.flanco,
    })),
  };
}

const PREMIO = {
  pasiva: 'Hay una pasiva ? para cada quien.',
  objeto: 'Dejó un objeto.',
  reparacion: 'Las estructuras se repararon y el equipo ganó oro.',
};
const peligro = (clave, titulo, texto) => ({ clase: 'peligro', clave, importante: true, titulo, texto });
const bueno = (clave, titulo, texto) => ({ clase: 'espinas', clave, titulo, texto });
const CRITICA = 35;

// Qué se avisa en cada evento. `V`: la defensa en ese momento. Devuelve { toast, dura, sonido, registro }, o null si no toca.
export function avisoVigilia(k, a, b, V) {
  if (!V) return null;
  const e = V.estructuras[a],
    enPie = V.meteoritos.filter((m) => !m.cae).length;
  if (k === 'ko') {
    const trae = textoTrae({
      jefes: Math.floor(b / 10),
      subjefes: b % 10,
      meteoritos: V.trae.meteoritos,
      francos: V.trae.francos,
    });
    return {
      toast: `⚔ ¡Oleada ${a} de ${V.total}!${trae ? ` Llegan ${trae}` : ''}`,
      dura: 3,
      sonido: 'hit',
      registro: peligro('oleada', `Oleada ${a}`, `Atacan ${porDonde(V.flancos)}.${trae ? ` Traen ${trae}.` : ''}`),
    };
  }
  if (k === 'kf') return { toast: `✔ Oleada ${a} superada. Reparen antes de la siguiente`, dura: 3, sonido: 'lvl' };
  if (k === 'kv') return { toast: '★ ¡El bastión resistió! La nave viene por ustedes', dura: 5, sonido: 'lvl' };
  if (k === 'ki') {
    const T = METEORITOS[a];
    return {
      toast:
        enPie > 1 ? `☄ ¡${enPie} meteoritos llaman enemigos a la vez! Repártanse` : '☄ ¡Rómpanlo o seguirá invocando enemigos!',
      dura: 3.2,
      registro: peligro(
        `meteorito${a}${b}`,
        T.n,
        `¡Impacto en el flanco ${FLANCOS[b]}! Destrúyelo o seguirá invocando enemigos.`,
      ),
    };
  }
  if (k === 'kr')
    return {
      toast: `✔ ${METEORITOS[a].n} destruido`,
      dura: 2.4,
      sonido: 'pick',
      registro: bueno('roto', METEORITOS[a].n, `Destruido: ya no llama enemigos. ${PREMIO[PREMIOS[b]] || ''}`),
    };
  if (k === 'kj') {
    const tipo = Object.keys(MON)[a];
    return {
      toast: `⚠ ¡${MON[tipo]?.n}!`,
      dura: 1.8,
      sonido: 'hit',
      registro: peligro('jefe', 'Jefes', `Llegó ${MON[tipo]?.n}. Aléjenlo de las torres: persigue al héroe que tenga cerca.`),
    };
  }
  if (!e) return null;
  if (k === 'kt')
    return {
      toast: e.campamento
        ? e.vida <= CRITICA
          ? '⚠ ¡El campamento está por caer!'
          : '⚠ ¡Atacan el campamento!'
        : `⚠ ¡Atacan la ${e.n}!`,
      dura: 1.6,
      sonido: e.campamento ? 'no' : null,
      // No es de los importantes: con varias a la vez taparían el aviso de un meteorito o de un jefe.
      registro: { ...peligro('ataque' + a, e.n, `Bajo ataque: le queda ${e.vida} % de vida.`), importante: false },
    };
  if (k === 'kd')
    return e.campamento
      ? { toast: '✖ ¡Cayó el campamento!', dura: 4, sonido: 'boom' }
      : {
          toast: `✖ ¡Cayó la ${e.n}!`,
          dura: 2.6,
          sonido: 'boom',
          registro: peligro('ataque' + a, e.n, 'Destruida. Quédate junto a ella, sin enemigos cerca, para levantarla.'),
        };
  if (k === 'ka')
    return {
      toast: `✔ La ${e.n} está en pie otra vez`,
      dura: 2,
      sonido: 'pick',
      registro: bueno('ataque' + a, e.n, 'Reconstruida.'),
    };
  return null;
}
