// Arrastrar con el ratón o con el dedo (pointer events) dentro de `raiz`.
//   origen:  selector de lo que se arrastra; su data-arrastra dice qué es
//   destino: selector de la zona donde se suelta
//   alSoltar(id, dentro, origen)
// Un toque sin mover no es arrastre: sigue siendo un clic normal.
const MINIMO = 8; // px antes de empezar

export function arrastrar(raiz, { origen, destino, alSoltar }) {
  let actual = null,
    comerClic = false;
  const zona = () => raiz.querySelector(destino);
  const dentro = (e) => {
    const r = zona()?.getBoundingClientRect();
    return !!r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  };
  function empezar() {
    const dibujo = actual.el.querySelector('svg, img, canvas') ?? actual.el,
      copia = document.createElement('div');
    copia.className = 'arrastrado';
    copia.append(dibujo.cloneNode(true));
    document.body.append(copia);
    actual.copia = copia;
    actual.el.classList.add('en-mano');
    zona()?.classList.add('espera');
  }
  function mover(e) {
    if (e.pointerId !== actual?.puntero) return;
    if (!actual.copia) {
      if (Math.hypot(e.clientX - actual.x, e.clientY - actual.y) < MINIMO) return;
      empezar();
    }
    actual.copia.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    zona()?.classList.toggle('encima', dentro(e));
  }
  function limpiar() {
    actual?.copia?.remove();
    actual?.el.classList.remove('en-mano');
    zona()?.classList.remove('espera', 'encima');
    actual = null;
    removeEventListener('pointermove', mover);
    removeEventListener('pointerup', soltar);
    removeEventListener('pointercancel', cancelar);
  }
  function soltar(e) {
    if (e.pointerId !== actual?.puntero) return;
    const { el, id, copia } = actual;
    limpiar();
    if (!copia) return;
    // El navegador manda un clic al soltar: sin esto cerraría la ventana o contaría como toque.
    comerClic = true;
    setTimeout(() => (comerClic = false), 0);
    if (el.isConnected) alSoltar(id, dentro(e), el);
  }
  function cancelar(e) {
    if (e.pointerId === actual?.puntero) limpiar();
  }
  raiz.addEventListener('pointerdown', (e) => {
    const el = e.target.closest?.(origen);
    if (!el || e.button || actual) return;
    actual = { el, id: el.dataset.arrastra, puntero: e.pointerId, x: e.clientX, y: e.clientY, copia: null };
    addEventListener('pointermove', mover);
    addEventListener('pointerup', soltar);
    addEventListener('pointercancel', cancelar);
  });
  raiz.addEventListener('dragstart', (e) => {
    if (e.target.closest?.(origen)) e.preventDefault();
  });
  addEventListener(
    'click',
    (e) => {
      if (!comerClic) return;
      comerClic = false;
      e.stopPropagation();
      e.preventDefault();
    },
    true,
  );
}
