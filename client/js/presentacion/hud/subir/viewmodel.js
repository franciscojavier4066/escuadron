import { ATERRIZA, enLaPuerta } from '../../../dominio/partida/abordar.js';

// Pregunta «¿Ya te quieres ir?» antes de subir a la nave donde está el herrero. `leer` da
// { nave: [x, y, reloj, despegue], herrero, heroe, caido, aBordo, ocupado } o null; `enviar` le avisa al anfitrión.
export function crearSubirVM({ leer, enviar }) {
  let preguntando = false,
    respondida = false; // no se repite hasta que sale del círculo y vuelve a entrar
  const responder = () => {
    if (!preguntando) return false;
    preguntando = false;
    respondida = true;
    return true;
  };
  return {
    preguntando: () => preguntando,
    estado() {
      const s = leer(),
        [x, y, reloj, despegue] = s?.nave || [],
        lista = !!s?.nave && !!s.herrero && reloj > ATERRIZA && despegue < 0,
        dentro = lista && enLaPuerta({ x, y }, s.heroe);
      if (!dentro) respondida = false;
      preguntando = dentro && !respondida && !s.caido && !s.aBordo && !s.ocupado;
      return preguntando;
    },
    quedarse: responder,
    subir() {
      if (!responder()) return false;
      enviar();
      return true;
    },
  };
}
