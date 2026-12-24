import { prof, saveProf } from '../../../datos/perfil-repositorio.js';
import { syncMe } from '../../../datos/sala.js';
import { alPulsar } from '../../comun/clics.js';
import { abrirVentana } from '../../comun/ventana.js';
import { matSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { G, idx } from '../../partida/estado.js';
import { sfx } from '../../sonido/efectos.js';
import { crearHerreroVM } from './viewmodel.js';

function leerMision() {
  if (!G) return null;
  const materiales = G.pl[idx]?.[36];
  return { mid: G.mid, materiales: Array.isArray(materiales) ? materiales : [0, 0, 0, 0] };
}
const vm = crearHerreroVM({
  leer: () => prof,
  guardar() {
    saveProf();
    syncMe();
  },
  leerMision,
});

const mejoraHtml = (id, s) =>
  s
    ? `<small>A +${s.nivel}: ${s.costo}</small><button type="button" class="btn ${s.sePuede ? 'pri' : ''}" data-smup="${id}" ${s.sePuede ? '' : 'disabled'} style="margin-top:6px;padding:6px 12px">Mejorar a +${s.nivel}</button>`
    : '<small>Nivel máximo</small>';
const objetoHtml = (o) =>
  `<div class="ach ${o.nivel ? 'ok' : ''}"><div class="ai" style="filter:none;opacity:1">${itemSvg(o.it, 34)}</div><div style="flex:1;min-width:0"><b>${o.it.n}${o.nivel ? ' +' + o.nivel : ''}</b><small>Nv ${o.it.lv} · ${o.tipo}${o.equipado ? ' · equipado' : ''}</small>${mejoraHtml(o.it.id, o.siguiente)}</div></div>`;

function pintar() {
  const s = vm.estado();
  abrirVentana(
    'Herrero',
    `<p class="in">Mejora cualquier objeto hasta +9: cada nivel le da +7 % a todas sus estadísticas (la velocidad que quita no aumenta). Si falla, el objeto baja un nivel (nunca se rompe) y pierdes el oro y los materiales. Los cambios valen desde ya.</p><div class="smh"><span>Oro: <b>${s.oro}</b></span>${s.materiales.map((m, i) => `<span>${matSvg(i)} ${m.n}: <b>${m.hay}</b></span>`).join('')}</div>${s.mensaje ? `<p class="smm">${s.mensaje}</p>` : ''}<div class="achg">${s.objetos.map(objetoHtml).join('')}</div>`,
  );
}
export function abrirHerrero() {
  vm.abrir();
  pintar();
}
export const materialesGastados = vm.gastado;
export function iniciarHerrero() {
  alPulsar('enc', {
    smup: (id) => {
      const r = vm.mejorar(id);
      if (!r) return;
      sfx(r.exito ? 'lvl' : 'no');
      pintar();
    },
  });
}
