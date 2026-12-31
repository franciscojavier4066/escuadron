import { HECHIZO, LUGARES } from '../../../dominio/hechizos/catalogo.js';
import { KITS, TECLAS } from '../../../dominio/heroes/kits/index.js';
import { POT } from '../../../dominio/objetos/pociones.js';
import { $ } from '../../comun/dom.js';
import { iconoHabilidad } from '../../graficos/habilidades/index.js';
import { iconoHechizo } from '../../graficos/hechizos-iconos.js';
import { potSvg } from '../../graficos/iconos.js';
import { costTxt } from '../../textos.js';

// Lo que en la PC se hace con Esc y con F. Las habilidades y el ataque básico están en la barra de abajo.
const soloTactil =
  '<button type="button" class="pot shopb con-dedo" data-gp="1" title="Menú" data-icono="☰"></button><button type="button" class="pot shopb con-dedo" id="herreroBtn" data-gf="1" title="Hablar con el herrero" hidden>⚒ Herrero</button>';
// Botones fijos de la partida: se arman una vez al entrar y barra/vista.js solo cambia sus datos.
const botonera = (musica, teclado, auto) =>
  `<button type="button" class="pot shopb" data-gb="1" title="Inventario (tecla I)" data-icono="🎒"><span>Inventario</span><kbd>I</kbd><b id="bagn">0</b></button><button type="button" class="pot shopb" data-gs="1" title="Tienda (tecla T)" data-icono="🛒"><span>Tienda</span><kbd>T</kbd></button><button type="button" class="pot shopb" data-gk="1" title="Combinaciones de pasivas (tecla C)" data-icono="✦"><span>Combos</span><kbd>C</kbd><b id="combn"></b></button><button type="button" class="pot shopb con-raton${musica ? '' : ' apagada'}" data-gm="1" title="Música (tecla M)" data-icono="🎵"><kbd>M</kbd><b id="musn">${musica ? 'Sí' : 'No'}</b></button><button type="button" class="pot shopb con-raton${auto ? ' on' : ''}" id="autoBtn" data-ga="1" aria-pressed="${!!auto}" title="Ataque básico automático (tecla A)" data-icono="⚔"><kbd>A</kbd><b id="auton">${auto ? 'Sí' : 'No'}</b></button><button type="button" class="pot shopb" data-gc="1" title="Configuración de controles" data-icono="⚙"><b id="ctln">${teclado ? 'Teclado' : 'Ratón'}</b></button>${soloTactil}`;
const pocion = (p, i) =>
  `<button type="button" class="pot" data-dp="${i}" title="${p.n} · ${p.d}"><i class="pfill" id="pf${i}" style="background:${p.col}40"></i>${potSvg(i)}<kbd>${i + 1}</kbd><b id="potn${i}">0</b></button>`;
// El icono llena la casilla; la recarga lo tapa como un reloj (`.cd`) y el botón de aprender va por fuera.
const habilidad = (heroe, k) =>
  `<div class="ab ${k === 'r' ? 'ult' : ''}" id="ab_${k}"><div class="arte">${iconoHabilidad(heroe, k)}<div class="cd"></div><div class="t"></div></div><kbd>${k.toUpperCase()}</kbd><div class="rk"></div><small class="nom">${KITS[heroe][k].n}</small><small class="ec">${costTxt(heroe, k)}</small><small class="dm" id="dm_${k}"></small><button type="button" class="up" data-up="${k}" title="Subir (tecla ${k.toUpperCase()})"></button></div>`;

// Hechizos de D y F. Un espacio sin comprar se ve con candado; en el celular no sale.
const hechizo = (id, i) => {
  const k = LUGARES[i];
  return `<div class="ab mini ${id || 'cerrado'}" id="ab_${k}" data-hechizo="${k}"><div class="arte">${id ? iconoHechizo(id) : '🔒'}<div class="cd"></div><div class="t"></div></div><kbd>${k.toUpperCase()}</kbd><small>${id ? HECHIZO[id].n : 'Cerrado'}</small></div>`;
};

export function armarBarra({ heroe, hechizos, musica, teclado, auto }) {
  $('potbar').innerHTML = botonera(musica, teclado, auto);
  $('abil').innerHTML =
    `<div class="sts" id="stc"></div><div class="pots">${POT.map(pocion).join('')}</div>` +
    TECLAS.map((k) => habilidad(heroe, k)).join('') +
    `<div class="spl">${hechizos.map(hechizo).join('')}</div><button type="button" class="con-dedo" id="atacar" aria-label="Atacar">⚔</button>`;
  quitarAtaque(auto);
}
// En el celular, si el héroe ataca solo sobra el botón ⚔: la Q ocupa su lugar (estilos/tactil.css).
const quitarAtaque = (auto) => $('abil').classList.toggle('sin-ataque', !!auto);
export function pintarBotonAuto(prendido) {
  const b = $('autoBtn');
  if (!b) return;
  b.classList.toggle('on', prendido);
  b.setAttribute('aria-pressed', prendido);
  b.querySelector('b').textContent = prendido ? 'Sí' : 'No';
  quitarAtaque(prendido);
}
