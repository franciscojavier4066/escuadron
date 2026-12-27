// Tiempo de las misiones (pedido de Francisco): al pasarse no se pierde, empieza la furia final y todo empeora
// hasta que el equipo venza al jefe o caiga. La Torre del Abismo, Enfrentamiento y el tutorial no tienen reloj.
export const TIEMPO = {
  base: 7, // minutos en Normal: estos, más los de cada zona del mapa
  porZona: 1,
  // Más difícil, más tiempo. Sube un poco menos de lo que se alarga la misión (medido: 1, 1.3, 1.65 y 2.2).
  dificultad: [1, 1.25, 1.5, 1.8],
  aviso: 60, // segundos antes del final en que avisa
};

// Los pares [al empezar, al máximo] cambian poco a poco durante `crece` segundos.
export const FURIA = {
  crece: 90,
  subjefes: {
    primero: 2, // segundos hasta los primeros
    cada: [13, 6],
    salen: [1, 0.5], // cuántos por vez: base y por jugador
    tope: [2, 1], // cuántos a la vez: base y por jugador
    creceTope: 30, // cada tantos segundos cabe uno más
    maximo: 8, // nunca más que estos: es lo que cabe en cada envío de la red
    vida: 0.7, // parte de la vida de un subjefe normal
    lejos: [480, 620],
  },
  meteoritos: {
    cada: [1.6, 0.6], // segundos entre una caída y otra
    aviso: [1.4, 1], // segundos para salir del círculo
    dano: [0.08, 0.1, 0.12, 0.14], // parte de la vida máxima, por dificultad
    masDano: [1, 2],
    radio: 120,
    alHeroe: 0.4, // probabilidad de que apunte justo a un héroe; si no, cae cerca
    cerca: 320,
  },
  // `ritmo`: camina, ataca y recarga esas veces más rápido.
  jefe: { ritmo: [1.5, 2.2], dano: [1.4, 2.5] },
};

// Segundos que tiene el equipo, redondeados a medio minuto. `zonas`: las del mapa.
export const segundosDeMision = (zonas, dificultad) =>
  Math.round((TIEMPO.base + TIEMPO.porZona * zonas) * TIEMPO.dificultad[dificultad | 0] * 2) * 30;
