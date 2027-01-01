// Lo que los encargos necesitan saber y nada más lo cuenta: cuántos cofres abrió el equipo y si llegó la furia final.
// Corre en la PC del anfitrión y viaja en `ec`. El avance de cada quien lo saca su pantalla (dominio/encargos/avance.js).
export const contarCofre = (h) => (h.cofres = (h.cofres || 0) + 1);
// La de la Catacumba no cuenta: para entonces la partida ya se ganó.
export function anotarFuria(h) {
  if (!h.cat) h.huboFuria = 1;
}
export const infoEncargos = (h) => [h.cofres || 0, h.huboFuria || 0];
export const leerEncargos = (g) => ({ cofres: +g?.ec?.[0] || 0, furia: !!g?.ec?.[1] });
