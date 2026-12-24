import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { heroImg } from '../../graficos/heroes-sprites.js';
import { runeSvg } from '../../graficos/runas-iconos.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { crearRunasVM } from './viewmodel.js';

const vm = crearRunasVM(perfil);
const APAGADA = '#a3acd6',
  BASICA = '#ffd166';

const recomendadasHtml = (s) =>
  `<div class="rrec">${heroImg(s.heroe.id, 1.7)}<span>${
    s.usaRecomendadas
      ? `<b>✓ Llevas las runas recomendadas para ${s.heroe.n}</b><small>Ya puedes jugar. Cámbialas solo si quieres.</small>`
      : `<b>¿No sabes cuáles elegir?</b><small>Usa las que mejor le quedan a ${s.heroe.n}.</small>`
  }</span>${s.sePuedeDeshacer ? '<button type="button" class="btn" data-rdes="1">Deshacer</button>' : ''}${s.usaRecomendadas ? '' : '<button type="button" class="btn sec" data-rrec="1">Usar recomendadas</button>'}</div>`;

const ramaHtml = (b, heroe) =>
  `<button type="button" data-rb="${b.i}" aria-pressed="${b.elegida}" style="--rc:${b.c}">${runeSvg(b.principal.id, b.c, 38)}<b>${b.n}</b><span>${b.d}</span><small>${b.principal.d}</small>${b.recomendada ? `<em>★ Para ${heroe.n}</em>` : ''}</button>`;

const activaHtml = (o, color) => `<li>${runeSvg(o.id, o.basica ? BASICA : color, 26)}<span><b>${o.n}</b>${o.d}</span></li>`;

const parejaHtml = (fila, color) =>
  `<div class="rpar">${fila.map((o) => `<button type="button" data-rs="${o.valor}" aria-pressed="${o.elegida}">${runeSvg(o.id, o.elegida ? color : APAGADA, 26)}<span><b>${o.n}</b>${o.d}</span></button>`).join('<i>o</i>')}</div>`;

const bonoHtml = (fila, i) =>
  `<div class="rbono"><span>Bono ${i + 1}</span>${fila.map((o) => `<button type="button" data-rf="${o.valor}" aria-pressed="${o.elegido}">${runeSvg(o.k, o.elegido ? BASICA : APAGADA, 18)}${o.d}</button>`).join('')}</div>`;

const detalleHtml = (s) =>
  `<p class="nota">Elige una de cada pareja y 2 bonos pequeños.</p><div class="rpares">${s.filas.map((f) => parejaHtml(f, s.color)).join('')}</div>${s.basicos.map(bonoHtml).join('')}`;

export function pintarRunas() {
  const s = vm.estado(),
    el = $('runes');
  el.style.setProperty('--rc', s.color);
  el.innerHTML =
    recomendadasHtml(s) +
    `<div class="restilos">${s.ramas.map((b) => ramaHtml(b, s.heroe)).join('')}</div>` +
    `<div class="rcab"><h4>También te da</h4><button type="button" class="btn" data-rdet="1" aria-expanded="${s.detalle}">${s.detalle ? 'Listo' : 'Personalizar'}</button></div>` +
    (s.detalle ? detalleHtml(s) : `<ul class="ractivas">${s.activas.map((o) => activaHtml(o, s.color)).join('')}</ul>`);
}
export function iniciarRunas() {
  alPulsar('runes', {
    rrec: vm.usarRecomendadas,
    rdes: vm.deshacer,
    rdet: () => {
      vm.alternarDetalle();
      pintarRunas();
    },
    rb: (i) => vm.elegirRama(+i),
    rs: (v) => vm.elegirRuna(...v.split(':').map(Number)),
    rf: (v) => {
      const [i, k] = v.split(':');
      vm.elegirBasico(+i, k);
    },
  });
  alCambiarPerfil(pintarRunas);
}
