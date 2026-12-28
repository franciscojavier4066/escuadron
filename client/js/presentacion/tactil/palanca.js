import { $ } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { PALANCA } from '../partida/controles.js';
import { L } from '../partida/estado.js';
import { cv } from '../partida/lienzo.js';
import { leerPalanca } from './palanca-medidas.js';

// La palanca aparece donde se apoya el dedo, en la mitad izquierda de la pantalla.
let dedo = null; // { id, x, y }: qué dedo la mueve y dónde se apoyó

function dibujar(px, py) {
  const el = $('palanca');
  el.classList.toggle('viva', !!dedo);
  el.style.left = dedo ? dedo.x + 'px' : '';
  el.style.top = dedo ? dedo.y + 'px' : '';
  el.firstElementChild.style.transform = `translate(${px}px, ${py}px)`;
}
export function soltarPalanca() {
  dedo = null;
  PALANCA.rumbo = null;
  if (L) L.mv = false;
  dibujar(0, 0);
}
const miDedo = (e) => [...e.changedTouches].find((t) => t.identifier === dedo?.id);

export function iniciarPalanca() {
  cv.addEventListener(
    'touchstart',
    (e) => {
      if (mode !== 'game') return;
      e.preventDefault(); // sin zoom, sin gesto de volver y sin clics de ratón fingidos
      const t = [...e.changedTouches].find((t) => t.clientX < innerWidth / 2);
      if (dedo || !t) return;
      dedo = { id: t.identifier, x: t.clientX, y: t.clientY };
      dibujar(0, 0);
    },
    { passive: false },
  );
  cv.addEventListener(
    'touchmove',
    (e) => {
      const t = miDedo(e);
      if (!t) return;
      e.preventDefault();
      const { rumbo, px, py } = leerPalanca(dedo.x, dedo.y, t.clientX, t.clientY);
      PALANCA.rumbo = rumbo;
      if (!rumbo && L) L.mv = false;
      dibujar(px, py);
    },
    { passive: false },
  );
  for (const fin of ['touchend', 'touchcancel']) cv.addEventListener(fin, (e) => miDedo(e) && soltarPalanca());
}
