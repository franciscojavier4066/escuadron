import { SVP } from '../../../dominio/partida/pasivas-catalogo.js';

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
        opciones: enPantalla.oferta.map((i) => ({ i, ...SVP[i], nota: niveles[i] ? 'Nivel ' + (niveles[i] + 1) : 'Nueva' })),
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
