import { SVP } from '../../../dominio/partida/pasivas-catalogo.js';

// Elegir 1 de 3 pasivas al recoger un «?». `enviar` le manda la elección al anfitrión.
export function crearEleccionVM({ leer, enviar }) {
  let enPantalla = null, // solo se puede elegir lo que ya se ve
    respondida = ''; // oferta contestada: se oculta mientras llega la respuesta del anfitrión
  return {
    hayOferta: () => !!enPantalla,
    estado() {
      const p = leer();
      enPantalla = p?.oferta && JSON.stringify(p.oferta) !== respondida ? p.oferta : null;
      if (!p?.oferta) respondida = '';
      if (!enPantalla) return null;
      const niveles = Object.fromEntries(p.niveles);
      return {
        segundos: Math.ceil(p.tiempo),
        opciones: enPantalla.map((i) => ({ i, ...SVP[i], nota: niveles[i] ? 'Nivel ' + (niveles[i] + 1) : 'Nueva' })),
      };
    },
    elegir(n) {
      if (enPantalla?.[n] == null) return false;
      respondida = JSON.stringify(enPantalla);
      enPantalla = null;
      enviar(n);
      return true;
    },
  };
}
