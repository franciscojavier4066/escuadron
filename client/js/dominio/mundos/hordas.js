import { WORLDS } from './mundos.js';

// Hordas constantes en todas las misiones (pedido de Francisco): enemigos débiles que no paran de salir, para ir
// limpiándolos con las pasivas. La Torre del Abismo tiene las suyas en asedio.js.
export const HORDAS = {
  inicio: 10, // segundos de calma al aterrizar
  cada: 1.2, // segundos entre un grupo y otro
  grupo: [3, 1], // cuántos salen: base y por jugador
  tope: [13, 2], // cuántos puede haber a la vez: base y por jugador
  crece: [3, 9], // el tope sube esto por minuto, hasta este máximo
  conJefe: 0.5, // con un jefe o subjefe despierto, el tope baja a esta parte
  lejos: [540, 700], // a qué distancia del héroe aparecen
  perdido: 1050, // el que queda más lejos que esto de todos vuelve a aparecer cerca
  // Cada tanto llega una horda grande de un solo tipo, que rodea a un héroe.
  grande: { primera: 35, cada: 45, cuantos: [8, 2], lejos: [480, 560] },
  limite: 34, // nunca más que estos: es lo que cabe en cada envío de la red
  // Cada tantos caídos por jugador, la horda suelta un «?». Después del último ya no da más.
  pasivas: [15, 75, 190],
};

// Qué sale en cada mundo al principio, a la mitad y al final del mapa (su figura y su fuerza están en monstruos.js).
const TIPOS = {
  ceniza: [
    ['Eq', 'Eq', 'Mu'],
    ['Eq', 'Ar', 'Ea', 'Mu'],
    ['Eq', 'Eg', 'Ea', 'Es'],
  ],
  peste: [
    ['Ar', 'Ar', 'Mu'],
    ['Ar', 'Es', 'Mu'],
    ['Ar', 'Es', 'Eq', 'Mu'],
  ],
  glaciar: [
    ['Eh', 'Eh', 'Mu'],
    ['Eh', 'Ea', 'Mu', 'An'],
    ['Eh', 'Eg', 'Ea', 'An'],
  ],
  tormenta: [
    ['Mu', 'Mu', 'Eq'],
    ['Mu', 'Es', 'Ea', 'Eq'],
    ['Mu', 'Dc', 'Eg', 'Ea'],
  ],
  vacio: [
    ['An', 'An', 'Di'],
    ['An', 'Dc', 'Di'],
    ['An', 'Dc', 'Eg', 'Di'],
  ],
  carmesi: [
    ['Xm', 'Xm', 'Eq'],
    ['Xm', 'Dc', 'Xm', 'Ea'],
    ['Xm', 'Dc', 'Di', 'Eg'],
  ],
  catacumba: [
    ['Eq', 'Dc', 'Ea'],
    ['Dc', 'Eg', 'Di', 'Ea'],
  ],
};
export function tiposDeHorda(mapa, zona, zonas) {
  const T = (mapa.drag ? TIPOS.catacumba : TIPOS[WORLDS[mapa.w]?.id]) || TIPOS.ceniza;
  return T[Math.min(T.length - 1, Math.floor((zona / zonas) * T.length))];
}
