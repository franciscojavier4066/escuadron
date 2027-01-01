// Reloj que sigue contando aunque la página no se vea. El navegador detiene requestAnimationFrame en una pestaña oculta
// y frena sus temporizadores, pero no los de un Worker.
const CADA = 25;

export function iniciarLatido(alLatir) {
  let reloj = null;
  // Sin Worker, el temporizador normal: oculto late una vez por segundo y el bucle recupera lo que faltó.
  const respaldo = () => {
    if (reloj) return;
    reloj = setInterval(alLatir, CADA);
  };
  try {
    const url = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${CADA})`], { type: 'text/javascript' })),
      w = new Worker(url);
    w.onmessage = alLatir;
    w.onerror = respaldo;
  } catch (e) {
    respaldo();
  }
}
