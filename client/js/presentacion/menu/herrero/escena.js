import { POSES_HERRERO, herreroUrl, yunqueUrl } from '../../graficos/herrero-sprites.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { sonarEspera, sonarMartillo, sonarMejora, sonarRotura } from '../../sonido/fragua.js';

// El herrero junto a su yunque, con la casilla del objeto encima, y los 5 segundos en que lo forja.
export const DURA_FORJA = 5000;
const GOLPES = [500, 1050, 1600, 2150, 2700, 3250]; // ms de cada martillazo
const ESPERA = 3500; // aquí deja de golpear y crece la luz
const GOLPE_FINAL = 4850;
const LEVANTA = 230; // cuánto antes de cada golpe sube el martillo

const casillaHtml = (o) =>
  o
    ? `<button type="button" class="yq-casilla llena" data-smquita="1" data-arrastra="${o.it.id}" data-de="casilla" style="--ic:${o.ficha.calidad?.c ?? o.it.col}" title="${o.it.n}: toca para sacarlo">${itemSvg(o.it, 56)}${o.nivel ? `<em>+${o.nivel}</em>` : ''}</button>`
    : '<div class="yq-casilla"><span>Arrastra aquí tu objeto</span></div>';

export const escenaHtml = (o, pose = 'quieto') =>
  `<div class="yq" id="yunque" data-pose="${pose}"><div class="yq-luz"></div>${casillaHtml(o)}<img class="yq-yunque" src="${yunqueUrl()}" alt="">${POSES_HERRERO.map((p) => `<img class="yq-herrero" data-p="${p}" src="${herreroUrl(p)}" alt="${p === pose ? 'El herrero' : ''}">`).join('')}<div class="yq-chispas"></div><div class="yq-barra"><i></i></div></div>`;

const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function chispas(yq, cuantas) {
  if (sinMovimiento()) return;
  const caja = yq.querySelector('.yq-chispas');
  for (let i = 0; i < cuantas; i++) {
    const c = document.createElement('i'),
      a = -Math.PI * (0.08 + Math.random() * 0.84),
      d = 40 + Math.random() * 80;
    c.style.cssText = `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--c:${['#fde047', '#fb923c', '#fff7ed'][i % 3]}`;
    c.addEventListener('animationend', () => c.remove());
    caja.append(c);
  }
}
function golpear(yq, fuerza) {
  yq.dataset.pose = 'golpe';
  yq.classList.remove('sacude');
  void yq.offsetWidth; // reinicia la sacudida
  yq.classList.add('sacude');
  sonarMartillo(fuerza);
  chispas(yq, Math.round(10 * fuerza));
}

// Anima la forja. `sigueAbierta` dice si la ventana aún se ve; si se cerró, se detiene y llama a `alCancelar`.
export function forjar(yq, { sigueAbierta, alTerminar, alCancelar }) {
  const relojes = [];
  const en = (ms, hacer) =>
    relojes.push(
      setTimeout(() => {
        if (yq.isConnected && sigueAbierta()) return hacer();
        relojes.forEach(clearTimeout);
        alCancelar();
      }, ms),
    );
  yq.style.setProperty('--dura', DURA_FORJA + 'ms');
  yq.classList.add('forjando');
  for (const ms of [...GOLPES, GOLPE_FINAL]) en(ms - LEVANTA, () => (yq.dataset.pose = 'alto'));
  for (const ms of GOLPES) en(ms, () => golpear(yq, 1));
  en(ESPERA, () => {
    yq.dataset.pose = 'quieto';
    yq.classList.add('a-punto');
    sonarEspera((GOLPE_FINAL - ESPERA) / 1000);
  });
  en(GOLPE_FINAL, () => golpear(yq, 1.5));
  en(DURA_FORJA, alTerminar);
}

const cambioHtml = (c) => `<li><span>${c.n}</span>${c.antes} → <b>${c.despues}</b></li>`;
// El mensaje grande del final.
export const resultadoHtml = ({ exito, it, antes, nivel, cambios }) =>
  `<div class="yq-final ${exito ? 'bien' : 'mal'}" role="alert"><div class="yq-pieza">${itemSvg(it, 72)}</div><strong>${exito ? '¡MEJORADO!' : '¡SE ROMPIÓ LA MEJORA!'}</strong><p>${it.n} ${exito ? 'sube' : 'baja'} de +${antes} a <b>+${nivel}</b>${exito ? '' : '. El objeto sigue siendo tuyo.'}</p><ul>${cambios.map(cambioHtml).join('')}</ul><button type="button" class="btn pri" data-smsigue="1">Continuar</button></div>`;
export const sonarResultado = (exito) => (exito ? sonarMejora() : sonarRotura());
