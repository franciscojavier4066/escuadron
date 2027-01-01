import { GEMLV } from '../../../dominio/objetos/piedras.js';
import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { gemSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { extrasHtml, verTipoEnInventario } from '../inventario/vista.js';
import { verMascotas } from '../mascotas/vista.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { textoEfectividad } from './efectividad.js';
import { siluetaHtml } from './silueta.js';
import { crearEquipoVM } from './viewmodel.js';

const vm = crearEquipoVM(perfil);

const cabeceraHtml = ({ usados, espacios, otroEspacio }) =>
  `<div class="dhead"><span>Piezas equipadas: <b>${usados}/${espacios}</b></span>${otroEspacio ? `<button type="button" class="dbuy" data-bs="1" ${otroEspacio.sePuede ? '' : 'disabled'}>+1 espacio · ${otroEspacio.precio} oro</button>` : ''}</div>`;

const avisoHtml = ({ urgentes, nulas }) =>
  urgentes
    ? `<b class="eft ${nulas ? 'nula' : 'baja'}">⚠ ${nulas ? `${nulas} en 0 %: ${nulas > 1 ? 'no dan' : 'no da'} nada` : `${urgentes} por debajo de 25 %`}</b>`
    : '<span>Tu equipo se gasta al usarlo.</span>';
const repararHtml = (r) =>
  r
    ? `<div class="dhead rep">${avisoHtml(r)}<button type="button" class="dbuy" data-rp="1">🔧 Reparar ${r.cuantas > 1 ? `las ${r.cuantas}` : ''} · ${r.costo} oro</button></div>`
    : '';

const setHtml = (S) =>
  `<div class="eqtot" style="border-color:${S.c}88"><h4 style="color:${S.c}">${S.n} (${S.activas}/10 piezas activas)</h4>${S.bonos.map((b) => `<small style="color:${b.activo ? S.c : 'var(--mute)'}">${b.activo ? '✔' : '○'} ${b.piezas} piezas: ${b.texto}</small>`).join('')}</div>`;

const piezaHtml = (f) =>
  `<div class="eqr" style="--ic:${f.calidad?.c ?? f.it.col}">${itemSvg(f.it, 32)}<div><b>${f.it.n}${f.calidad ? ` <span style="color:${f.calidad.c}">${f.calidad.n}</span>` : ''}${f.set ? ` <span style="color:${f.set.c}">${f.set.q}</span>` : ''}</b><small><span class="lv">Nv ${f.it.lv}</span> · ${f.tipo} · ${f.it.d}${f.efectividad < 100 ? `<br><span class="eft ${f.estado}">${textoEfectividad(f)}</span>` : ''}${f.sirve ? '' : `<br><b style="color:#94a3b8">Inactivo: solo funciona con ${f.rol}</b>`}${f.piedra ? `<br><span style="color:${f.piedra.c}">${gemSvg(f.piedra.k, 14)} ${f.piedra.n}: ${f.piedra.d} (en nivel ${GEMLV})</span>` : ''}${extrasHtml(f)}</small></div></div>`;

const estadisticasHtml = ({ piezas, totales, sets }) =>
  piezas.length
    ? sets.map(setHtml).join('') +
      `<div class="eqtot"><h4>Total del equipo</h4><div>${totales.map((t) => `<span><b>${t.valor}</b>${t.n}</span>`).join('')}</div><small>Cada objeto se activa al llegar a su nivel en la misión. En Normal y Difícil se usan hasta 8 piezas; en Experto y Diabólico, hasta 10.</small></div><div class="eqlist">${piezas.map(piezaHtml).join('')}</div>`
    : '<p class="slotinfo">Cada pieza va en su casilla. Toca un objeto de la lista «Tus objetos» para ponértelo.</p>';

// Al ponerse una pieza que suelta rayos, o al llegar a +7 la que ya llevaba, el héroe da una descarga.
const DESCARGA = 900; // lo que dura en estilos/rayos.css, en milisegundos
let fuerzas = null,
  hasta = 0;
function recienCargado({ casillas }) {
  const ahora = new Map(casillas.filter((c) => c.it).map((c) => [c.id, c.rayos]));
  if (fuerzas && [...ahora].some(([id, f]) => f > (fuerzas.get(id) ?? 0))) hasta = performance.now() + DESCARGA;
  fuerzas = ahora;
  return performance.now() < hasta;
}

export function pintarEquipo() {
  const s = vm.estado();
  $('slots').innerHTML =
    cabeceraHtml(s) +
    repararHtml(s.porReparar) +
    siluetaHtml(s.casillas, { id: s.heroe, aspecto: s.aspecto, rayos: s.rayos, descarga: recienCargado(s), mascota: s.mascota }) +
    estadisticasHtml(s);
}
export function iniciarEquipo() {
  alPulsar('slots', {
    bs: () => mostrarMensaje(vm.comprarEspacio()),
    rp: () => mostrarMensaje(vm.repararPuesto()),
    un: (id) => vm.quitar(id),
    hueco: verTipoEnInventario,
    mascota: verMascotas,
  });
  alCambiarPerfil(pintarEquipo);
}
