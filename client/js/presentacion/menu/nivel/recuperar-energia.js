import { ENER } from '../../../dominio/heroes/energia.js';
import { ROLES } from '../../../dominio/heroes/heroes.js';
import { PUNTOS } from '../../../dominio/heroes/puntos.js';
import { PLANTA_ENERGIA, TOMAR_PLANTA } from '../../../dominio/mundos/plantas.js';
import { ITEMS } from '../../../dominio/objetos/catalogo.js';
import { GEMLV, GEMS } from '../../../dominio/objetos/piedras.js';
import { REGENERA, REGENERA_PIEDRA, REGENERA_SET } from '../../../dominio/objetos/regeneracion.js';

const pct = (v) => `${Math.round(v * 1000) / 10} %`;
const EJEMPLO = 500; // energía máxima con la que se explica cuánto es el porcentaje
const NORMALES = ITEMS.filter((it) => it.s.ren && !it.set)
  .map((it) => it.n)
  .join(', ');
const POR_PUNTO = PUNTOS.find((p) => p.id === 'regeneracion').da;
const { energia, vida, brota } = PLANTA_ENERGIA,
  { tarda } = TOMAR_PLANTA;

// La explicación de cómo se recupera la energía, para el héroe elegido (pedido de Francisco). Los números salen de las reglas.
export function recuperarEnergia(rol) {
  const { hn } = ROLES[rol],
    [maxima, , porSegundo] = ENER[rol].e,
    planta = `quédate ${tarda} s junto a una`;
  if (!maxima)
    return {
      titulo: 'Cómo se recupera la energía',
      intro: `${hn} no usa energía: sus habilidades cuestan vida. Los puntos y objetos de energía no le sirven.`,
      formas: [
        { n: 'Plantas de energía', d: `${planta} y ${hn} recupera ${pct(vida)} de su vida. Vuelve a crecer en ${brota} s.` },
      ],
    };
  return {
    titulo: 'Cómo se recupera la energía',
    intro: `Se recupera sola todo el tiempo: ${hn} empieza la misión con ${porSegundo} por segundo, y sube con cada nivel. Puedes acelerarla de cuatro formas:`,
    formas: [
      {
        n: 'Puntos de nivel',
        d: `cada punto en «Energía por segundo» suma ${pct(POR_PUNTO)} de tu energía máxima cada segundo.`,
      },
      {
        n: 'Anillo y amuleto',
        d: `los normales dan ${pct(REGENERA)} de tu energía máxima por segundo (${NORMALES}) y los de Dragón y Hielo, ${pct(REGENERA_SET)}. Con anillo y amuleto de set son ${pct(REGENERA_SET * 2)}: si tienes ${EJEMPLO} de energía máxima, ${EJEMPLO * REGENERA_SET * 2} más por segundo.`,
      },
      {
        n: GEMS.en.n,
        d: `cada una que pongas en un objeto con hueco suma ${pct(REGENERA_PIEDRA)} de tu energía máxima por segundo, desde el nivel ${GEMLV}. Antes de colocarla, el herrero la sube un poco en cada nivel.`,
      },
      {
        n: 'Plantas de energía',
        d: `${planta} y todo el equipo recupera ${pct(energia)} de golpe. Vuelve a crecer en ${brota} s.`,
      },
    ],
  };
}
