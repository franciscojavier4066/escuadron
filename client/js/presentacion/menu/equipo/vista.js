import { GEMLV } from '../../../dominio/objetos/piedras.js';
import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { gemSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { extrasHtml } from '../inventario/vista.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { siluetaHtml } from './silueta.js';
import { crearEquipoVM } from './viewmodel.js';

const vm = crearEquipoVM(perfil);

const cabeceraHtml = ({ usados, espacios, otroEspacio }) =>
  `<div class="dhead"><span>Piezas equipadas: <b>${usados}/${espacios}</b>${otroEspacio ? ' · ' : ''}</span>${otroEspacio ? `<button type="button" class="dbuy" data-bs="1" ${otroEspacio.sePuede ? '' : 'disabled'}>+1 espacio · ${otroEspacio.precio} oro</button>` : ''}</div><p class="slotinfo" style="margin:2px 0 8px">Cada pieza va en su casilla. Puedes llenar tantas casillas como espacios tengas (en partida se usan hasta 8 en Normal/Difícil y 10 en Experto/Diabólico).</p>`;

const setHtml = (S) =>
  `<div class="eqtot" style="border-color:${S.c}88"><h4 style="color:${S.c}">${S.n} (${S.activas}/10 piezas activas)</h4>${S.bonos.map((b) => `<small style="color:${b.activo ? S.c : 'var(--mute)'}">${b.activo ? '✔' : '○'} ${b.piezas} piezas: ${b.texto}</small>`).join('')}</div>`;

const piezaHtml = (f) =>
  `<div class="eqr" style="--ic:${f.calidad?.c ?? f.it.col}">${itemSvg(f.it, 32)}<div><b>${f.it.n}${f.calidad ? ` <span style="color:${f.calidad.c}">${f.calidad.n}</span>` : ''}${f.set ? ` <span style="color:${f.set.c}">${f.set.q}</span>` : ''}</b><small><span class="lv">Nv ${f.it.lv}</span> · ${f.tipo} · ${f.it.d}${f.sirve ? '' : `<br><b style="color:#94a3b8">Inactivo: solo funciona con ${f.rol}</b>`}${f.piedra ? `<br><span style="color:${f.piedra.c}">${gemSvg(f.piedra.k, 14)} ${f.piedra.n}: ${f.piedra.d} (en nivel ${GEMLV})</span>` : ''}${extrasHtml(f)}</small></div></div>`;

const estadisticasHtml = ({ piezas, totales, sets }) =>
  piezas.length
    ? sets.map(setHtml).join('') +
      `<div class="eqtot"><h4>Total del equipo</h4><div>${totales.map((t) => `<span><b>+${t.valor}</b>${t.n}</span>`).join('')}</div><small>Cada objeto se activa al llegar a su nivel en la misión.</small></div><div class="eqlist">${piezas.map(piezaHtml).join('')}</div>`
    : '<p class="slotinfo">Equipa objetos desde el inventario para ver sus estadísticas.</p>';

export function pintarEquipo() {
  const s = vm.estado();
  $('slots').innerHTML = cabeceraHtml(s) + siluetaHtml(s.casillas, s.heroe) + estadisticasHtml(s);
}
export function iniciarEquipo() {
  alPulsar('slots', { bs: () => mostrarMensaje(vm.comprarEspacio()), un: (id) => vm.quitar(id) });
  alCambiarPerfil(pintarEquipo);
}
