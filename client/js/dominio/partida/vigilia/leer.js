import { CURM } from '../../mundos/mapa.js';
import { METEORITOS } from '../../mundos/meteoritos.js';
import { FLANCOS, estructurasDelMapa, flancoDe } from '../../mundos/vigilia/defensa.js';

// Da nombre a los datos del Bastión de la Vigilia que viajan por la red (los arma `infoVigilia` en vigilia.js).
export function leerVigilia(vg) {
  if (!vg || !CURM.vigilia) return null;
  const [ola, fase, segundos, quedan, lados, E, mets] = vg,
    { oleadas } = CURM.vigilia,
    sigue = fase === 0 ? oleadas[ola] : oleadas[ola - 1];
  return {
    ola,
    total: oleadas.length,
    descanso: fase === 0,
    fin: fase === 2,
    segundos,
    quedan,
    flancos: FLANCOS.filter((_, k) => lados & (1 << k)),
    // Lo que trae la oleada que se pelea o, en el descanso, la que sigue.
    trae: {
      subjefes: sigue?.subjefes || 0,
      jefes: sigue?.jefes || 0,
      meteoritos: sigue?.meteoritos || 0,
      francos: sigue?.francos || 0,
    },
    estructuras: estructurasDelMapa().map((e, i) => {
      const [vida, estado, tiro] = E.slice(i * 3, i * 3 + 3);
      return {
        ...e,
        i,
        vida: Math.max(0, vida),
        obra: vida < 0 ? -vida : 0,
        caida: vida <= 0,
        atacada: estado === 1,
        repara: estado === 2,
        tiro,
      };
    }),
    meteoritos: mets.map((me) => {
      const [tipo, x, y, enPie, avance] = me;
      return { tipo, x, y, cae: !enPie, avance, id: METEORITOS[tipo].id, col: METEORITOS[tipo].col, flanco: flancoDe(x, y) };
    }),
  };
}
