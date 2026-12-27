import { prof, saveProf } from '../../../datos/perfil-repositorio.js';
import { syncMe } from '../../../datos/sala.js';
import { desgasteDe } from '../../../dominio/partida/leer-resumen.js';
import { alPulsar } from '../../comun/clics.js';
import { abrirVentana } from '../../comun/ventana.js';
import { matSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { G, idx } from '../../partida/estado.js';
import { sfx } from '../../sonido/efectos.js';
import { textoEfectividad } from '../equipo/efectividad.js';
import { crearHerreroVM } from './viewmodel.js';

function leerMision() {
  if (!G) return null;
  const materiales = G.pl[idx]?.[36];
  return { mid: G.mid, materiales: Array.isArray(materiales) ? materiales : [0, 0, 0, 0], desgaste: desgasteDe(G.pl[idx]) };
}
const vm = crearHerreroVM({
  leer: () => prof,
  guardar() {
    saveProf();
    syncMe();
  },
  leerMision,
});

const pideHtml = (alcanza, html) => `<span class="${alcanza ? 'si' : 'no'}">${alcanza ? '✓' : '✗'} ${html}</span>`;
const mejoraHtml = (id, s) =>
  s
    ? `<small>Mejora a +${s.nivel} · ${s.exito} % de éxito</small><div class="smpide">${pideHtml(s.oro.alcanza, s.oro.pide + ' de oro')}${s.materiales.map((m) => pideHtml(m.alcanza, `${matSvg(m.i, 14)} ${m.n} ${m.hay}/${m.pide}`)).join('')}</div>${s.sePuede ? `<button type="button" class="btn pri smbtn" data-smup="${id}">Mejorar a +${s.nivel}</button>` : `<p class="smfalta">${s.falta}</p>`}`
    : '<small>Nivel máximo</small>';
const repararHtml = (o) =>
  o.reparar
    ? `<div class="smrep"><span class="eft ${o.estado}">${textoEfectividad(o)}</span>${o.reparar.falta ? `<p class="smfalta">Reparar cuesta ${o.reparar.costo}: te faltan ${o.reparar.falta} de oro</p>` : `<button type="button" class="btn smbtn" data-smrep="${o.it.id}">Reparar · ${o.reparar.costo} oro</button>`}</div>`
    : '';
const conseguirHtml = (lista) =>
  lista.length
    ? `<div class="smdonde"><h4>Materiales que te faltan y dónde conseguirlos</h4>${lista.map((m) => `<div>${matSvg(m.i, 22)}<p><b>${m.n}</b>${m.donde}.${m.guardados ? `<em>Tienes ${m.guardados} en tu perfil, pero no en la mochila. Cárgalos en el menú antes de entrar a la torre.</em>` : ''}</p></div>`).join('')}</div>`
    : '';
const objetoHtml = (o) =>
  `<div class="ach ${o.nivel ? 'ok' : ''}"><div class="ai" style="filter:none;opacity:1">${itemSvg(o.it, 34)}</div><div style="flex:1;min-width:0"><b>${o.it.n}${o.nivel ? ' +' + o.nivel : ''}</b><small>Nv ${o.it.lv} · ${o.tipo}${o.equipado ? ' · equipado' : ''}</small>${repararHtml(o)}${mejoraHtml(o.it.id, o.siguiente)}</div></div>`;

function pintar() {
  const s = vm.estado();
  abrirVentana(
    'Herrero',
    `<p class="in">Mejora cualquier objeto hasta +9: cada nivel le da +7 % a todas sus estadísticas (la velocidad que quita no aumenta). Si falla, el objeto baja un nivel (nunca se rompe) y pierdes el oro y los materiales. También repara con oro lo que se gastó, siempre con éxito. Los cambios valen desde ya.</p><div class="smh"><span>Oro: <b>${s.oro}</b></span>${s.materiales.map((m, i) => `<span>${matSvg(i)} ${m.n}: <b>${m.hay}</b></span>`).join('')}</div>${s.mensaje ? `<p class="smm">${s.mensaje}</p>` : ''}${conseguirHtml(s.porConseguir)}<div class="achg">${s.objetos.map(objetoHtml).join('')}</div>`,
  );
}
export function abrirHerrero() {
  vm.abrir();
  pintar();
}
export const materialesGastados = vm.gastado;
export function iniciarHerrero() {
  alPulsar('enc', {
    smrep: (id) => {
      if (!vm.reparar(id)) return;
      sfx('lvl');
      pintar();
    },
    smup: (id) => {
      const r = vm.mejorar(id);
      if (!r) return;
      sfx(r.exito ? 'lvl' : 'no');
      pintar();
    },
  });
}
