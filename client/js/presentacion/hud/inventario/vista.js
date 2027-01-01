import { prof } from '../../../datos/perfil-repositorio.js';
import { me } from '../../../datos/sala.js';
import { DIF } from '../../../dominio/mundos/dificultad.js';
import { leerJugador } from '../../../dominio/partida/leer-resumen.js';
import { alPulsar } from '../../comun/clics.js';
import { $, pintarSiCambia } from '../../comun/dom.js';
import { conTecla } from '../../comun/tactil.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { siluetaHtml } from '../../menu/equipo/silueta.js';
import { G, idx } from '../../partida/estado.js';
import { mascotaJugador } from '../../partida/mascotas.js';
import { abrirPanel, cerrarPanel, estaAbierto } from '../paneles.js';
import { crearBolsaVM } from './viewmodel.js';

const vm = crearBolsaVM({
  leer: () => prof,
  leerMision: () => ({ ...leerJugador(G.pl[idx]), heroe: me.rl, piezas: DIF[G.df | 0].sl, mascota: mascotaJugador(idx) }),
});

const objetoHtml = ({ it, c, nota }) =>
  `<div class="bagc" title="${it.n} · ${it.d}">${itemSvg(it)}<span style="color:${c}">${it.n.split(' ')[0]}</span><small>${nota}</small></div>`;

export function pintarBolsa() {
  if (!G || idx < 0) return;
  $('bagn').textContent = vm.cuantos();
  if (!estaAbierto('gbag')) return;
  const s = vm.estado();
  pintarSiCambia(
    'gbag',
    `<div class="gsh"><b>Inventario</b><span>Botín ${s.botin.length}/${s.espacios}</span><button type="button" data-gbx="1">${conTecla('Cerrar', 'I')}</button></div><h4 class="wsh" style="margin-top:6px">Tu equipo · nivel ${s.nivel}</h4><p class="sub" style="font-size:12px;margin:0 0 6px">Las piezas grises se activan al llegar a su nivel. Para cambiarlas usa la ${conTecla('tienda', 'T')}. Lo que usas se gasta: repáralo en Equipo al volver.</p>${siluetaHtml(s.casillas, { id: s.heroe, aspecto: s.aspecto, rayos: s.rayos, mascota: s.mascota }, true)}<h4 class="wsh" style="margin-top:10px">Botín de la misión</h4><p class="sub" style="font-size:12.5px;margin:6px 0">Empieza vacío en cada misión. Lo que recoges se guarda aquí y pasa a tu perfil al terminar, aunque pierdas. Cada objeto que cae tiene dueño: el aro de color y el nombre te dicen de quién es.${s.oroRepetidos ? ` Los repetidos te darán ${s.oroRepetidos} de oro.` : ''}</p><div class="bagg">${s.botin.map(objetoHtml).join('')}${'<div class="bagc e"></div>'.repeat(s.libres)}</div>`,
  );
}
export function alternarBolsa() {
  if (estaAbierto('gbag')) return cerrarPanel('gbag');
  abrirPanel('gbag');
  pintarBolsa();
}
export function iniciarBolsa() {
  alPulsar('gbag', { gbx: alternarBolsa });
}
