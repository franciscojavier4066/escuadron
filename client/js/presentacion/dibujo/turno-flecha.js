// Cuándo se ve la flecha que guía al equipo. No toca la pantalla: recibe datos y devuelve qué flecha toca, o null.
export const TURNO = {
  entrada: 3.6, // la llegada en nave no cuenta: aún no se controla al héroe
  dura: 10, // lo que se ve cada indicación
  quieto: 60, // tiempo en la misma zona para que salga el aviso de avanzar
  aviso: 5, // lo que se ve ese aviso
};
// Estas se quedan hasta que el jugador ve en pantalla lo que señalan; desde ahí corren sus 10 s.
const HASTA_VERLO = new Set(['subjefe', 'jefe', 'nave']);
const ARRIBA = 150; // el destino está adelante si queda al menos así de arriba
const SALTO = 1; // si la pantalla estuvo detenida, no se descuenta todo de golpe

export const nuevoTurno = () => ({ t: null, vistas: {}, zona: null, enZona: 0, aviso: 0 });

// `turno` se actualiza en cada cuadro. Datos:
//   t         reloj de la misión en segundos (se detiene en la pausa)
//   etapa     zona abierta del equipo; con cada etapa vuelve a salir la indicación
//   zona      zona donde está este jugador
//   yo        { x, y } de su héroe
//   destino   { id, x, y } de rumbo.js, o null
//   enVista   si el destino se ve en su pantalla
//   ocupada   si otra flecha manda (hay que revivir a alguien): nada se gasta
export function turnoDeFlecha(turno, { t, etapa, zona, yo, destino, enVista, ocupada }) {
  const dt = turno.t === null ? 0 : Math.min(SALTO, Math.max(0, t - turno.t));
  turno.t = t;
  if (zona !== turno.zona) Object.assign(turno, { zona, enZona: 0, aviso: 0 });
  if (t < TURNO.entrada || ocupada) return null;
  turno.enZona += dt;
  if (!destino) return null;

  const clave = `${etapa}:${destino.id}`,
    vista = (turno.vistas[clave] ??= { queda: TURNO.dura, corre: !HASTA_VERLO.has(destino.id) });
  if (enVista) vista.corre = true;
  if (vista.corre) vista.queda -= dt;
  if (vista.queda > 0) {
    turno.aviso = 0;
    // Mientras guía hacia el jefe o la nave no está perdido: el minuto cuenta desde que se quita.
    if (HASTA_VERLO.has(destino.id)) turno.enZona = 0;
    return { ...destino, aviso: false };
  }
  if (turno.aviso > 0) turno.aviso -= dt;
  // Con el destino a la vista no hace falta avisar: ya está donde debe.
  else if (turno.enZona > TURNO.quieto && !enVista) Object.assign(turno, { enZona: 0, aviso: TURNO.aviso });
  if (turno.aviso <= 0) return null;
  // Se avanza hacia arriba. Solo si lo que falta quedó al lado o atrás, el aviso apunta ahí.
  const adelante = destino.y < yo.y - ARRIBA;
  return { ...destino, ...(adelante && { x: yo.x, y: destino.y }), aviso: true };
}
