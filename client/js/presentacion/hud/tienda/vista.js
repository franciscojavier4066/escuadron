import { prof, saveProf } from '../../../datos/perfil-repositorio.js';
import { syncMe } from '../../../datos/sala.js';
import { leerJugador } from '../../../dominio/partida/leer-resumen.js';
import { alPulsar } from '../../comun/clics.js';
import { pintarSiCambia } from '../../comun/dom.js';
import { conTecla, tactil } from '../../comun/tactil.js';
import { toast } from '../../comun/toast.js';
import { potSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { pushAct } from '../../partida/acciones.js';
import { oroGastado } from '../../menu/herrero/vista.js';
import { G, idx } from '../../partida/estado.js';
import { sfx } from '../../sonido/efectos.js';
import { abrirPanel, cerrarPanel, estaAbierto } from '../paneles.js';
import { crearTiendaPartidaVM } from './viewmodel.js';

const vm = crearTiendaPartidaVM({
  leer: () => prof,
  guardar() {
    saveProf();
    syncMe();
  },
  leerMision() {
    const j = leerJugador(G.pl[idx]);
    return { ...j, oro: Math.max(0, j.oro - oroGastado(G.mid)), dificultad: G.df | 0 };
  },
  tactil,
  pedirPocion: (i) => pushAct('k' + i),
});

const pocionHtml = (p, i) =>
  `<div class="gpo">${potSvg(i)}<span><b>${p.n}</b><small>${p.nota}</small></span><button type="button" data-bp="${i}" ${p.sePuede ? '' : 'disabled'}>${p.boton}</button></div>`;
const objetoHtml = ({ it, equipado }) =>
  `<div class="gpo">${itemSvg(it)}<span><b>${it.n}</b><small>Nv ${it.lv} · ${it.d}</small></span><button type="button" data-ge="${it.id}" class="${equipado ? 'on' : ''}">${equipado ? 'Quitar' : 'Equipar'}</button></div>`;

export function pintarTiendaPartida() {
  if (!estaAbierto('gshop') || !G) return;
  const s = vm.estado();
  pintarSiCambia(
    'gshop',
    `<div class="gsh"><b>Tienda</b><span>Oro de la misión ${s.oro}</span><button type="button" data-gx="1">${conTecla('Cerrar', 'T')}</button></div><h4>Pociones (máx. 3 de cada una)</h4>${s.pociones.map(pocionHtml).join('')}<h4>Tus objetos (${s.usados}/${s.espacios} espacios)</h4>${s.grupos.map((g) => `<h5 class="segt">${g.n}</h5>${g.objetos.map(objetoHtml).join('')}`).join('') || '<p class="sub">Aún no tienes objetos.</p>'}`,
  );
}
export function alternarTienda() {
  if (estaAbierto('gshop')) return cerrarPanel('gshop');
  abrirPanel('gshop');
  pintarTiendaPartida();
}
export function iniciarTiendaPartida() {
  alPulsar('gshop', {
    gx: alternarTienda,
    bp: (i) => {
      vm.comprarPocion(i);
      sfx('pick');
    },
    ge: (id) => {
      const aviso = vm.alternar(id);
      if (aviso) toast(aviso, 2.2);
      pintarTiendaPartida();
    },
  });
}
