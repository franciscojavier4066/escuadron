import { fuerzaDelHeroe } from '../../../dominio/objetos/rayos.js';
import { cx } from '../../partida/lienzo.js';
import { CUADROS, LADO_RAYOS, ORILLA, POR_SEGUNDO, trazosDeRayos } from './trazos.js';

// Los rayos de lo que está en +7 o más. Cada animación se pinta una sola vez, con su brillo, en una tira de cuadros:
// en la partida se copia un cuadro y en el menú la mueve el CSS (estilos/rayos.css). Así no cuesta en un celular.
const COLORES = [null, ['#38bdf8'], ['#38bdf8', '#60a5fa'], ['#facc15', '#38bdf8', '#facc15']]; // por fuerza
const DETALLE = 4, // píxeles de la tira por cada píxel de la figura
  CELDA = LADO_RAYOS * DETALLE,
  GROSOR = 0.5,
  TOPE = 24; // tiras guardadas
const tiras = new Map();

// Cuadritos en línea, para que se vea de píxeles como las figuras.
function linea(q, puntos, lado) {
  for (let k = 1; k < puntos.length; k++) {
    const [[x0, y0], [x1, y1]] = [puntos[k - 1], puntos[k]],
      pasos = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / GROSOR);
    for (let i = 0; i <= pasos; i++) {
      const en = (a, b) => Math.round((a + ((b - a) * i) / pasos) / GROSOR) * GROSOR - lado / 2;
      q.fillRect(en(x0, x1), en(y0, y1), lado, lado);
    }
  }
}
function pintarTira(tipos, fuerza) {
  const im = document.createElement('canvas'),
    q = im.getContext('2d'),
    colores = COLORES[fuerza];
  im.width = CELDA * CUADROS;
  im.height = CELDA;
  for (let c = 0; c < CUADROS; c++) {
    q.setTransform(DETALLE, 0, 0, DETALLE, c * CELDA + ORILLA * DETALLE, ORILLA * DETALLE);
    trazosDeRayos(tipos, fuerza, c).forEach((puntos, n) => {
      q.fillStyle = q.shadowColor = colores[n % colores.length];
      q.shadowBlur = 5;
      linea(q, puntos, GROSOR * 3);
      q.shadowBlur = 0;
      q.fillStyle = '#ffffff';
      linea(q, puntos, GROSOR);
    });
  }
  return { im, hoja: null };
}
function tiraDe(tipos, fuerza) {
  const clave = fuerza + tipos.join();
  let t = tiras.get(clave);
  if (t)
    tiras.delete(clave); // vuelve a entrar al final: así sale primero la que menos se usa
  else t = pintarTira(tipos, fuerza);
  tiras.set(clave, t);
  if (tiras.size > TOPE) {
    const [vieja, { hoja }] = tiras.entries().next().value;
    hoja?.remove();
    tiras.delete(vieja);
  }
  return t;
}
const tiraDelHeroe = (rayos) =>
  tiraDe(
    rayos.map((r) => r.tipo),
    fuerzaDelHeroe(rayos),
  );

// En la partida, sobre la figura del héroe y con su mismo centro (ver drawHeroSpr).
export function dibujarRayos(rayos, t) {
  if (!rayos.length) return;
  const k = 4.4,
    cuadro = Math.floor(t * POR_SEGUNDO) % CUADROS;
  cx.drawImage(
    tiraDelHeroe(rayos).im,
    cuadro * CELDA,
    0,
    CELDA,
    CELDA,
    -(14 + ORILLA) * k,
    -(17 + ORILLA) * k,
    LADO_RAYOS * k,
    LADO_RAYOS * k,
  );
}
// La imagen va en una regla de estilo y no en el HTML: pesa mucho y las pantallas comparan su HTML para saber si repintar.
let hojas = 0;
function claseDe(tira) {
  if (!tira.hoja) {
    tira.clase = 'tira-' + ++hojas;
    tira.hoja = document.createElement('style');
    tira.hoja.textContent = `.${tira.clase}{background-image:url(${tira.im.toDataURL()})}`;
    document.head.append(tira.hoja);
  }
  return tira.clase;
}
const html = (tira, s) =>
  `<span class="rayos" style="--lado:${Math.round(LADO_RAYOS * s)}px" aria-hidden="true"><i class="${claseDe(tira)}"></i></span>`;
// En el menú, encima de la imagen del héroe dibujada a escala `s`.
export const rayosHtml = (rayos, s) => (rayos.length ? html(tiraDelHeroe(rayos), s) : '');
// Encima del objeto, en su casilla.
export const rayosDeCasillaHtml = (fuerza) => (fuerza ? html(tiraDe(['centro'], fuerza), 1.7) : '');
