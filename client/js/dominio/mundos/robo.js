// Robo de vida de los enemigos: qué parte del daño que hacen se vuelve vida suya. Cada uno trae la suya en MON (`roba`).
export const ROBO = {
  dificultad: [0.8, 1, 1.2, 1.4], // por cuánto se multiplica en cada dificultad
  marca: 0.3, // cuánto más le roban a quien lleva la marca sangrienta
  altar: { radio: 300, mas: 0.35 }, // cerca de un altar roban todos, también los que no saben
  vinculo: { radio: 320, mas: 0.25, comparte: 0.5 }, // cerca de un gólem: roban más y otro herido recibe esa parte
  tope: 0.85, // lo más que un héroe puede quitarle a ese robo
  aviso: 1.2, // segundos que se juntan antes de anunciar cuánto se robó
};
// Lo que gana el equipo al romper el Meteorito de sangre.
export const SELLO = { dura: 45, freno: 0.5, robo: 0.08 };
