import { MON } from '../../../dominio/mundos/monstruos.js';
import { CATA, LAYN, WORLDS } from '../../../dominio/mundos/mundos.js';
import { mapThumb } from '../../dibujo/escenario.js';
import { monImg } from '../../graficos/monstruos-sprites.js';
import { dorado as W } from './dorado.js';

const DONDE = {
  m: 'Solo en la Torre del Abismo. Muy rápido y explota al morir: aléjate.',
  k: 'Solo en la Torre del Abismo. Su escudo le quita la mitad del daño; al aturdirlo se rompe 4 s.',
  O: 'Torre del Abismo, piso 4. Invoca diablillos mientras siga en pie.',
  Q: 'Torre del Abismo, piso 5. Solo uno de los tres sellos es el verdadero; los falsos traen una emboscada.',
  A: 'Jefe de la Torre del Abismo. Tres fases: anillos de fuego, luego invoca diablillos y al final hace llover fuego. Al vencerlo aparece el herrero.',
  r: 'Grupos de monstruos de todos los mapas.',
  e: 'Grupos de monstruos de todos los mapas. Ataca de lejos.',
  z: 'Grupos de monstruos de todos los mapas. Muy rápido y vuela.',
  b: 'Grupos de monstruos de todos los mapas y la Catacumba.',
  h: 'Grupos de monstruos de todos los mapas y la Catacumba. Su hechizo es mágico.',
  P: 'Por todo el mapa. Rómpela a golpes: cura a todo el equipo.',
  S: 'Subjefe: cuida el paso al final de cada zona. En los mapas sin Coloso, uno más grande es el jefe final.',
  J: 'Jefe final del Trono del Coloso (Valle Ceniza). Al vencerlo en Difícil o más se abre el portal a la Catacumba.',
  w: 'Solo en la Catacumba del Dragón. Escupe fuego de lejos.',
  Y: 'Jefe del Santuario de Escarcha (Glaciar Eco). Aura que ralentiza, aliento helado, bolas de hielo desde el aire y un salto enorme que aplasta al caer.',
  i: 'Solo en Glaciar Eco. Sus proyectiles de hielo te ralentizan.',
  f: 'Solo en Glaciar Eco. Muy rápido.',
  D: 'Solo en la Catacumba del Dragón. Aliento de fuego avisado, coletazo, vuelo y lluvia de fuego.',
};
export const monstruos = () => {
  return `<p class="in">Todos los monstruos y dónde aparecen.</p><div class="eg">${Object.entries(MON)
    .map(
      ([k, m]) =>
        `<div class="ei" style="--ic:${m.col}">${monImg(k) ? `<img src="${monImg(k)}" width="44" height="44" style="object-fit:contain">` : ''}<div><b>${m.n}</b>${m.boss ? ' <small style="display:inline;color:#ff3b5c">· Jefe</small>' : ''}<small>Vida ${m.hp}${m.dmg ? ` · Daño ${m.dmg} ${m.ty === 'm' ? 'mágico' : 'físico'}` : ' · No ataca'}${m.boss ? ' · 20 % crítico, parte de su daño es verdadero' : ''}</small><small>${W(DONDE[k] || '')}</small></div></div>`,
    )
    .join('')}</div><p class="in" style="margin-top:10px">La vida y el daño suben con la dificultad y la zona.</p>`;
};

export const mapas = () => {
  return `<p class="in">Mundos y mapas. Ganar un mapa abre el siguiente.</p>${WORLDS.map((w) => `<h4 style="color:${w.col}">${w.n}${w.soon ? ' · próximamente' : ''}</h4>${w.maps ? `<p class="in">${w.d}</p><div class="eg">${w.maps.map((m) => `<div class="ei" style="--ic:${w.col}"><img class="mth" src="${mapThumb(m.lay, m.boss ? 1 : 0)}" alt=""><div><b>${m.n}</b><small>${LAYN[m.lay] || m.lay} · ${m.z} zonas · ${m.boss ? 'Jefe: Coloso del vacío' : 'Jefe: Acechador gigante'}</small>${m.boss ? `<small>${W('Desde Difícil abre el portal a la Catacumba del Dragón.')}</small>` : ''}</div></div>`).join('')}<div class="ei" style="--ic:#ef4444"><img class="mth" src="${mapThumb('valle', 0, 1)}" alt=""><div><b>${CATA.n}</b><small>Mapa secreto · 2 zonas · Jefe: Dragón de la Catacumba</small><small>${W('Entrada: portal tras vencer al Coloso en Difícil o más.')}</small></div></div></div>` : ''}`).join('')}`;
};
