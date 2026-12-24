import { ROLES } from '../../../dominio/heroes/heroes.js';
import { DIF } from '../../../dominio/mundos/dificultad.js';
import { QN } from '../../../dominio/objetos/calidad.js';
import { dupInfo } from '../../../dominio/partida/crear.js';
import { dupMsg } from '../../textos.js';
import { eleccion } from './eleccion.js';

const LUGARES = 5;
const mas = (x) => Math.round(x * 100 - 100);
const nombre = (s, vacio) => String(s.nm || vacio).slice(0, 16);

function textoDificultad(i, puedoElegir) {
  const d = DIF[i],
    calidades = QN.slice(1).filter((_, k) => d.q[k + 1] > 0);
  return (
    ` Dificultad ${d.n}: ${mas(d.cnt)} % más monstruos, ${mas(d.hp)} % más vida, ${mas(d.dmg)} % más daño` +
    (d.gold > 1 ? ` y ${mas(d.gold)} % más oro` : '') +
    (i ? `; objetos ${calidades.join(' y ')}` : '') +
    '.' +
    (puedoElegir ? '' : ' La elige el anfitrión.')
  );
}
function mensaje(s, e) {
  const n = s.listos.length;
  let m = '';
  if (!s.yo.rdy) m = n >= LUGARES ? 'El escuadrón está lleno (5).' : 'Pulsa «Estoy listo» para unirte al escuadrón.';
  else if (e.soyAnfitrion) m = `Eres el anfitrión: inicia cuando estén todos (${n}/${LUGARES}).`;
  else if (e.anfitrion) m = `Esperando a que ${nombre(e.anfitrion.s, 'el anfitrión')} inicie la misión.`;
  if (s.sinSala) m += ' Sin sala en línea: la misión será en solitario.';
  const mirando = s.presentes - n;
  if (mirando > 0 && s.enLinea) m += ` ${mirando} más en la sala sin unirse.`;
  m += textoDificultad(e.dificultad, e.puedoElegir);
  const repetidos = dupInfo(s.listos.map((o) => o.s.rl));
  if (repetidos.n > 0) m += ' ⚠ ' + dupMsg(repetidos);
  return m;
}

// Quiénes están listos, la dificultad y los botones «Estoy listo» e «Iniciar misión».
export function crearEscuadronVM({ leer, cambiar, iniciarMision, ahora = Date.now }) {
  return {
    estado() {
      const s = leer(),
        e = eleccion(s);
      return {
        lugares: Array.from({ length: Math.max(LUGARES, s.listos.length) }, (_, i) => {
          const o = s.listos[i];
          return o
            ? {
                nombre: nombre(o.s, 'Piloto'),
                heroe: ROLES[o.s.rl].hn + ' · ' + ROLES[o.s.rl].n,
                soyYo: o.peer === s.miId,
                anfitrion: i === 0,
              }
            : null;
        }),
        dificultades: DIF.map((d, i) => ({ n: d.n, c: d.col, elegida: i === e.dificultad, sePuede: e.puedoElegir })),
        listo: !!s.yo.rdy,
        puedeIniciar: e.soyAnfitrion,
        mensaje: mensaje(s, e),
      };
    },
    elegirDificultad: (df) => cambiar({ df }),
    alternarListo() {
      const rdy = leer().yo.rdy ? 0 : 1;
      cambiar({ rdy, rt: rdy ? ahora() : 0 });
    },
    iniciar() {
      const s = leer();
      if (eleccion(s).soyAnfitrion) iniciarMision(s.listos);
    },
  };
}
