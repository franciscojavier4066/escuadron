import { impedimento } from '../../../dominio/encargos/avance.js';
import { ENCARGO, GEMAS_SIN_HUEVO, PRECIO_CAMBIAR, textoEncargo, textosPremio } from '../../../dominio/encargos/catalogo.js';
import { alternarEncargo, cambiarEncargos, huevosQueFaltan } from '../../../dominio/perfil/encargos.js';
import { eleccion } from '../escuadron/eleccion.js';

// Los encargos que se ofrecen en Jugar: uno por nivel de estrellas, y solo se lleva uno a la vez.
export function crearEncargosVM({ leer, guardar, leerSala }) {
  function carta(p, id, e) {
    const E = ENCARGO[id],
      tomada = p.encg.toma === id,
      // Se avisa antes de entrar si con el mapa y la dificultad elegidos no se puede cumplir.
      no = impedimento(E, { w: e.mundo, m: e.mapa, df: e.dificultad });
    return {
      id,
      n: E.n,
      nivel: E.nivel,
      texto: textoEncargo(E),
      premios: textosPremio(E.premio),
      nota:
        E.premio.huevo && !huevosQueFaltan(p).length
          ? `Ya tienes todas las mascotas: en vez del huevo, ${GEMAS_SIN_HUEVO} gemas.`
          : '',
      tomada,
      aviso: no ? `Con lo que elegiste no se cumple: ${no.texto}.` : '',
    };
  }
  return {
    estado() {
      const p = leer(),
        e = eleccion(leerSala());
      return {
        cartas: p.encg.oferta.map((id) => carta(p, id, e)),
        hechos: p.encg.hechos,
        cambiar: { costo: PRECIO_CAMBIAR, puede: p.gold >= PRECIO_CAMBIAR },
      };
    },
    // Las dos devuelven el mensaje para el jugador; vacío si no pasó nada.
    alternar(id) {
      const p = leer();
      if (!alternarEncargo(p, id)) return '';
      guardar();
      return p.encg.toma ? `Aceptaste «${ENCARGO[id].n}». Lo verás arriba durante la partida.` : `Dejaste «${ENCARGO[id].n}».`;
    },
    cambiar() {
      if (!cambiarEncargos(leer())) return '';
      guardar();
      return 'Llegaron otros encargos.';
    },
  };
}
