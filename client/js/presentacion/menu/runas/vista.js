import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { runeSvg } from '../../graficos/runas-iconos.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { crearRunasVM } from './viewmodel.js';

const vm = crearRunasVM(perfil);
const APAGADA = '#a3acd6';

export function pintarRunas() {
  const s = vm.estado(),
    el = $('runes');
  el.style.setProperty('--rc', s.color);
  el.innerHTML =
    `<div class="rtabs">${s.ramas.map((b) => `<button type="button" data-rb="${b.i}" aria-pressed="${b.elegida}" style="--rc:${b.c}"><b class="rti">${runeSvg('b' + b.i, b.c)}${b.n}</b><small>${b.d}</small></button>`).join('')}</div>` +
    `<div class="rkey" style="display:flex;gap:12px;align-items:center">${runeSvg(s.principal.id, s.color, 40)}<div><small style="color:var(--mute)">Runa principal</small><b>${s.principal.n}</b>${s.principal.d}</div></div>` +
    s.filas
      .map(
        (fila, r) =>
          `<div class="rrow"><span>Fila ${r + 1}</span>${fila.map((o) => `<button type="button" data-rs="${o.valor}" aria-pressed="${o.elegida}"><b class="rti">${runeSvg(o.id, o.elegida ? s.color : APAGADA)}${o.n}</b><small>${o.d}</small></button>`).join('')}</div>`,
      )
      .join('') +
    s.basicos
      .map(
        (fila, i) =>
          `<div class="frag"><span>Básico ${i + 1}</span>${fila.map((o) => `<button type="button" data-rf="${o.valor}" aria-pressed="${o.elegido}"><b class="rti">${runeSvg(o.k, o.elegido ? '#ffd166' : APAGADA, 18)}${o.n}</b><small>${o.d}</small></button>`).join('')}</div>`,
      )
      .join('');
}
export function iniciarRunas() {
  alPulsar('runes', {
    rb: (i) => vm.elegirRama(+i),
    rs: (v) => vm.elegirRuna(...v.split(':').map(Number)),
    rf: (v) => {
      const [i, k] = v.split(':');
      vm.elegirBasico(+i, k);
    },
  });
  alCambiarPerfil(pintarRunas);
}
