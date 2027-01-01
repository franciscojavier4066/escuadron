import { ROLES } from '../../../dominio/heroes/heroes.js';
import { DIF } from '../../../dominio/mundos/dificultad.js';
import { WORLDS } from '../../../dominio/mundos/mundos.js';
import { aspectoEquipo } from '../../../dominio/objetos/aspecto.js';
import { QN } from '../../../dominio/objetos/calidad.js';
import { rayosEquipo } from '../../../dominio/objetos/rayos.js';
import { dupInfo } from '../../../dominio/partida/crear.js';
import { paraJugar, viendoResumen } from '../../../dominio/sala/escuadron.js';
import { dupMsg } from '../../textos.js';
import { eleccion } from './eleccion.js';

const LUGARES = 5;
const mas = (x) => Math.round(x * 100 - 100);
const nombre = (s, vacio) => String(s.nm || vacio).slice(0, 16);

function textoDificultad(i) {
  const d = DIF[i],
    calidades = QN.slice(1).filter((_, k) => d.q[k + 1] > 0);
  if (!i) return 'La mejor para empezar.';
  return `${mas(d.cnt)} % más monstruos, con ${mas(d.hp)} % más vida y ${mas(d.dmg)} % más daño. A cambio, ${mas(d.gold)} % más oro y objetos ${calidades.join(' y ')}.`;
}
// En una sala privada los lugares libres muestran a los compañeros que aún no están listos.
function lugares(s) {
  const listos = s.listos.map((o, i) => ({
      nombre: nombre(o.s, 'Piloto'),
      heroe: ROLES[o.s.rl].hn + ' · ' + ROLES[o.s.rl].n,
      soyYo: o.peer === s.miId,
      anfitrion: i === 0,
      listo: true,
      enResumen: viendoResumen(o),
    })),
    fuera = (s.codigo ? s.fuera : []).map((o) => ({
      nombre: nombre(o.s, 'Piloto'),
      heroe: o.jugando ? 'En una misión' : 'Todavía no está listo',
      soyYo: o.peer === s.miId,
      anfitrion: false,
      listo: false,
      enResumen: false,
    })),
    todos = [...listos, ...fuera].slice(0, LUGARES);
  return [...todos, ...Array(LUGARES - todos.length).fill(null)];
}
// Compañeros que podrían unirse: siguen en la sala y no están en una misión.
const porUnirse = (s) => s.fuera.filter((o) => o.peer !== s.miId && !o.jugando).length;

// Qué botones ve el jugador según su situación. Nunca hay más de uno principal.
function botones(s, e) {
  const listo = !!s.yo.rdy,
    solo = !listo && !s.codigo && !e.anfitrion;
  return {
    iniciar: listo && e.soyAnfitrion ? 'Iniciar misión' : solo ? 'Jugar solo' : '',
    listo: listo ? 'Cancelar listo' : solo && !porUnirse(s) ? '' : 'Estoy listo',
  };
}
function mensaje(s, e) {
  const n = s.listos.length,
    otros = porUnirse(s);
  if (!s.yo.rdy) {
    if (n >= LUGARES) return 'El escuadrón está lleno (5).';
    if (s.codigo) return 'Elige tu héroe y pulsa «Estoy listo».';
    if (e.anfitrion) return `${nombre(e.anfitrion.s, 'Alguien')} está armando un escuadrón. Pulsa «Estoy listo» para entrar.`;
    if (s.sinSala) return 'Sin conexión: por ahora solo puedes jugar solo.';
    if (otros) return `Hay ${otros} más en la sala pública. Pulsa «Estoy listo» para jugar juntos, o juega solo.`;
    return 'Para jugar con amigos, crea una sala.';
  }
  if (!e.soyAnfitrion) return `Esperando a que ${nombre(e.anfitrion?.s ?? {}, 'el anfitrión')} inicie la misión.`;
  const faltan = s.listos.filter((o) => o.peer !== s.miId && viendoResumen(o)).map((o) => nombre(o.s, 'Piloto'));
  if (faltan.length) return `Falta que ${faltan.join(', ')} cierre su resumen; si inicias ahora, se queda fuera.`;
  if (otros)
    return `Eres el anfitrión. Falta que ${otros} más ${otros > 1 ? 'pulsen' : 'pulse'} «Estoy listo» (${n}/${LUGARES}).`;
  if (n === 1 && s.codigo) return 'Eres el anfitrión. Espera a tus amigos o empieza ya.';
  return `Eres el anfitrión: inicia cuando estén todos (${n}/${LUGARES}).`;
}

// Quiénes están listos, la dificultad, el resumen de la barra de abajo y sus botones.
export function crearEscuadronVM({ leer, cambiar, iniciarMision, ahora = Date.now }) {
  return {
    estado() {
      const s = leer(),
        e = eleccion(s),
        repetidos = dupInfo(s.listos.map((o) => o.s.rl)),
        heroe = ROLES[s.yo.rl];
      return {
        lugares: lugares(s),
        dificultades: DIF.map((d, i) => ({ n: d.n, c: d.col, elegida: i === e.dificultad, sePuede: e.puedoElegir })),
        textoDificultad: (e.puedoElegir ? '' : 'La elige el anfitrión. ') + textoDificultad(e.dificultad),
        hayEquipo: !!s.codigo || s.listos.length > 0,
        listo: !!s.yo.rdy,
        botones: botones(s, e),
        mensaje: mensaje(s, e),
        aviso: repetidos.n > 0 ? '⚠ ' + dupMsg(repetidos) : '',
        resumen: {
          heroe: s.yo.rl,
          aspecto: aspectoEquipo(s.yo.lo, s.yo.lq),
          rayos: rayosEquipo(s.yo.lo, s.yo.lq, s.yo.lg),
          nombre: heroe ? `${heroe.hn} · ${heroe.n}` : '',
          mision: `${WORLDS[e.mundo].maps?.[e.mapa]?.n ?? WORLDS[e.mundo].n} · ${DIF[e.dificultad].n}`,
        },
      };
    },
    elegirDificultad: (df) => cambiar({ df }),
    alternarListo() {
      const rdy = leer().yo.rdy ? 0 : 1;
      cambiar({ rdy, rt: rdy ? ahora() : 0 });
    },
    // «Jugar solo» se pone listo e inicia de una vez.
    iniciar() {
      let s = leer();
      if (botones(s, eleccion(s)).iniciar && !s.yo.rdy) {
        cambiar({ rdy: 1, rt: ahora() });
        s = leer();
      }
      if (eleccion(s).soyAnfitrion) iniciarMision(paraJugar(s.listos));
    },
  };
}
