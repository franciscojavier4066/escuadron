import { EVOLUCIONES, recetaDeOferta } from '../../../dominio/partida/evoluciones-catalogo.js';
import { primeraSinRiesgo } from '../../../dominio/partida/eleccion.js';
import { textoPacto } from '../../../dominio/partida/pacto.js';
import { SVP } from '../../../dominio/partida/pasivas-catalogo.js';
import { seCombinaCon } from '../../../dominio/partida/refuerzos/rastreador.js';

const RASTREADORA = SVP.findIndex((s) => s.id === 'rastreador');
// Una opción de la oferta: una pasiva o, si todas están al máximo, una evolución.
function opcion(i, p, niveles) {
  const R = recetaDeOferta(i);
  if (R) return { i, evolucion: R.u, ...EVOLUCIONES[R.u], nota: `${SVP[R.a].n} + ${SVP[R.b].n}` };
  const nivel = (niveles[i] || 0) + 1,
    // La Flecha Rastreadora dice con cuál de las tuyas se junta, pero no qué sale.
    pareja = niveles[RASTREADORA] ? seCombinaCon(p, i) : null;
  return {
    i,
    ...SVP[i],
    nota: nivel > 1 ? 'Nivel ' + nivel : 'Nueva',
    combina: pareja == null ? '' : SVP[pareja].n,
    riesgo: SVP[i].riesgo ? textoPacto(nivel) : '',
  };
}
// Elegir 1 de 3 pasivas al recoger un «?». `enviar` le manda la elección al anfitrión.
export function crearEleccionVM({ leer, enviar }) {
  let enPantalla = null, // solo se puede elegir lo que ya se ve
    respondida = 0; // turno de la oferta contestada: se oculta mientras llega la respuesta del anfitrión
  return {
    hayOferta: () => !!enPantalla,
    estado() {
      const p = leer();
      enPantalla = p?.oferta && p.turno !== respondida ? { oferta: p.oferta, turno: p.turno } : null;
      if (!p?.oferta) respondida = 0;
      if (!enPantalla) return null;
      const niveles = Object.fromEntries(p.niveles);
      return {
        segundos: Math.ceil(p.tiempo), // 0: sin límite, el juego está en pausa
        evolucion: !!recetaDeOferta(enPantalla.oferta[0]),
        porTiempo: primeraSinRiesgo(enPantalla.oferta), // la que le toca si no contesta
        opciones: enPantalla.oferta.map((i) => opcion(i, p, niveles)),
      };
    },
    elegir(n) {
      if (enPantalla?.oferta[n] == null) return false;
      respondida = enPantalla.turno;
      enPantalla = null;
      enviar(n);
      return true;
    },
  };
}
