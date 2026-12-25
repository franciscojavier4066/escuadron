// El asedio de la Torre del Abismo (pedido de Francisco): demonios menores y meteoritos que no paran en toda la subida.
// Por dificultad van cuatro valores: Normal, Difícil, Experto y Diabólico.
export const ASEDIO = {
  inicio: 6, // segundos de calma al aterrizar
  demonios: {
    cada: 1.3, // segundos entre un grupo y otro
    grupo: [1, 1], // cuántos salen: base y por jugador
    tope: [5, 3], // cuántos puede haber a la vez: base y por jugador (la dificultad ya les sube vida y daño)
    lejos: [460, 600], // a qué distancia del héroe aparecen
  },
  meteoritos: {
    cada: [1.7, 1.5, 1.3, 1.1], // segundos entre una caída y otra
    porPiso: 0.05, // cada piso las acerca esta parte
    radio: 120,
    aviso: 1.4, // segundos para salir del círculo
    dano: [0.1, 0.12, 0.14, 0.16], // parte de la vida máxima
    alHeroe: 0.4, // probabilidad de que apunte justo a un héroe; si no, cae cerca
    cerca: 320,
  },
};
