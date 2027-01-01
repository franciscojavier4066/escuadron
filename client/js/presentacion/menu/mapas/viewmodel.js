import { conA } from '../../../dominio/comun/frases.js';
import { DIF } from '../../../dominio/mundos/dificultad.js';
import { guaridaTras } from '../../../dominio/mundos/guaridas.js';
import { MATERIALES } from '../../../dominio/mundos/materiales.js';
import { MON } from '../../../dominio/mundos/monstruos.js';
import { LAYN, LENN, WORLDS } from '../../../dominio/mundos/mundos.js';
import { segundosDeMision } from '../../../dominio/mundos/tiempo.js';
import { mapOpen, worldOpen, wpOf } from '../../../dominio/mundos/progreso.js';
import { eleccion } from '../escuadron/eleccion.js';

// Lo que distingue a los mapas con jefe, según el jefe (`bt`); sin `bt` es el Coloso.
const JEFES = {
  Y: {
    premio: 'hielo',
    texto:
      'Ríos helados que quitan vida: el destello se recarga en 8 s. El Rey Troll de Escarcha suelta el set de Hielo y piedras de dragón desde Difícil.',
  },
  PL: {
    premio: 'peste',
    texto:
      'La Larva madre escupe veneno en abanico, llama zumbadores y deja charcos nuevos; bajo media vida ataca más seguido. Da Corazón de brasa para el herrero.',
  },
  TH: {
    premio: 'tormenta',
    texto:
      'El Heraldo del trueno se eleva y hace caer rayos sobre cada héroe, y aparece donde marca el suelo; bajo media vida ataca más seguido. Da Cristal de escarcha para el herrero.',
  },
  VD: {
    premio: 'vacio',
    texto:
      'El Devorador del vacío jala, suelta anillos de daño verdadero y se eleva mientras deja zonas de vacío; bajo media vida ataca más seguido. Da Fragmento del abismo para el herrero.',
  },
  XS: {
    premio: 'carmesi',
    texto:
      'El Señor de la Sangre drena a todo el que esté en su círculo y sirve cálices que lo curan: rómpelos. Bajo media vida ataca más seguido. Da Corazón de brasa para el herrero.',
  },
  A: {
    premio: 'herrero',
    texto:
      'Siete pisos con retos distintos, con demonios menores y una lluvia de meteoritos que no paran. Al vencer al Señor del Abismo aparece el herrero: mejora tus objetos y piedras hasta +9 con oro y materiales. Lleva materiales en la mochila. Desde Difícil también suelta piedras de dragón.',
  },
  coloso: {
    premio: 'dragon',
    texto: 'En la Catacumba cae el set de Dragón.',
  },
};
const material = (m) => {
  if (!m.mat) return '';
  const [cual, min, max] = m.mat;
  return `Desde Difícil da ${min} a ${max} ${MATERIALES[cual].varios}: en la Forja se funden en pieles de hielo`;
};
// La Torre, Enfrentamiento y el Bastión de la Vigilia no tienen reloj.
const tiempo = (m, dificultad) => {
  if (m.tower || m.pvp || m.vigilia) return '';
  const min = String(segundosDeMision(m.z, dificultad) / 60).replace('.', ',');
  return `Tiempo en ${DIF[dificultad].n}: ${min} min; si se acaba, empieza la furia final`;
};
const portal = (A) => `Desde Difícil, al ganar se abre un portal ${conA(A.la)}, con un jefe mayor: ${MON[A.bt].n}`;
const extension = (m) => (m.vigilia ? `${m.vigilia.oleadas.length} oleadas` : m.z === 1 ? '1 arena' : m.z + ' zonas');
const PVP = 'Todos contra todos. El último héroe en pie gana. Si juegas solo es práctica: aguanta 3 minutos.';

export function crearMapasVM({ leer, leerSala, cambiar }) {
  function mundo(p, w, i, e) {
    const abierto = worldOpen(p, i),
      ganados = wpOf(p, i).filter((x) => x >= 0).length;
    return {
      i,
      n: w.n,
      c: w.col,
      elegido: i === e.mundo,
      sePuede: e.puedoElegir && abierto,
      nota: !abierto
        ? '🔒 Gana el mundo anterior'
        : ganados === w.maps.length
          ? 'Completado ✓'
          : `${ganados}/${w.maps.length} mapas`,
    };
  }
  function mapa(p, m, i, e) {
    const abierto = mapOpen(p, e.mundo, i),
      mejor = wpOf(p, e.mundo)[i],
      jefe = m.boss ? JEFES[m.bt] || JEFES.coloso : null,
      guarida = guaridaTras(e.mundo, i);
    return {
      n: m.n,
      forma: m.lay,
      conJefe: !!m.boss,
      premio: jefe?.premio,
      elegido: i === e.mapa,
      sePuede: e.puedoElegir && abierto,
      abierto,
      nota: `${LENN[m.z]} · ${extension(m)} · ${LAYN[m.lay]}`,
      portal: guarida?.n || '',
      detalles: [
        m.pvp && PVP,
        tiempo(m, e.dificultad),
        m.d,
        material(m),
        ...(m.bt ? [jefe?.texto, guarida && portal(guarida)] : [guarida && portal(guarida), jefe?.texto]),
      ].filter(Boolean),
      ganado: DIF.map((d, k) => ({ n: d.n, c: mejor >= k ? d.col : '' })),
    };
  }
  return {
    estado() {
      const p = leer(),
        e = eleccion(leerSala());
      return {
        puedoElegir: e.puedoElegir,
        mundos: WORLDS.map((w, i) => (w.soon ? null : mundo(p, w, i, e))).filter(Boolean),
        hayProximos: WORLDS.some((w) => w.soon),
        mapas: (WORLDS[e.mundo].maps || []).map((m, i) => mapa(p, m, i, e)),
      };
    },
    // Al cambiar de mundo se propone el primer mapa que falta ganar.
    elegirMundo(i) {
      cambiar({
        wm: [
          i,
          Math.max(
            0,
            wpOf(leer(), i).findIndex((x) => x < 0),
          ),
        ],
      });
    },
    elegirMapa: (i) => cambiar({ wm: [leerSala().yo.wm[0], i] }),
  };
}
