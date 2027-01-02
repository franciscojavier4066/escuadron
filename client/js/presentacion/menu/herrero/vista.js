import { prof, saveProf } from '../../../datos/perfil-repositorio.js';
import { syncMe } from '../../../datos/sala.js';
import { desgasteDe } from '../../../dominio/partida/leer-resumen.js';
import { arrastrar } from '../../comun/arrastrar.js';
import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { tactil } from '../../comun/tactil.js';
import { toast } from '../../comun/toast.js';
import { abrirVentana } from '../../comun/ventana.js';
import { gemSvg, matSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { G, done, idx } from '../../partida/estado.js';
import { sfx } from '../../sonido/efectos.js';
import { barraEfectividad, claseEfectividad, textoEfectividad } from '../equipo/efectividad.js';
import { compradoHtml, ofertaHtml } from './compra.js';
import { escenaHtml, forjar, resultadoHtml, sonarResultado } from './escena.js';
import { crearHerreroVM } from './viewmodel.js';

const TITULO = 'Herrero';
function leerMision() {
  if (!G || done.has(G.mid)) return null; // al terminar, lo ganado ya está en el perfil
  const materiales = G.pl[idx]?.[36];
  return {
    mid: G.mid,
    oro: G.pl[idx]?.[8] | 0,
    materiales: Array.isArray(materiales) ? materiales : [0, 0, 0, 0],
    desgaste: desgasteDe(G.pl[idx]),
  };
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
const cambioHtml = (c, hayMejora) =>
  `<tr class="${c.cambia ? 'sube' : ''}"><th>${c.n}</th><td>${c.antes}</td>${hayMejora ? (c.cambia ? `<td>→ <b>${c.despues}</b></td><td><em>${c.diferencia}</em></td>` : '<td colspan="2">no cambia</td>') : ''}</tr>`;
const suerteHtml = (o) =>
  `<p class="smsuerte"><b>${o.siguiente.exito} %</b> de éxito${o.siFalla == null ? '' : `<small>Si falla, ${o.siFalla < o.nivel ? 'baja a' : 'se queda en'} +${o.siFalla} y pierdes el oro y los materiales. ${o.gema ? 'La piedra' : 'El objeto'} no se pierde.</small>`}</p>`;
const mejoraHtml = (id, s) =>
  `<div class="smpide">${pideHtml(s.oro.alcanza, s.oro.pide + ' de oro')}${s.materiales
    .filter((m) => m.pide)
    .map((m) => pideHtml(m.alcanza, `${matSvg(m.i, 14)} ${m.n} ${m.hay}/${m.pide}`))
    .join(
      '',
    )}</div>${s.comprado ? compradoHtml(s.compra) : ''}${s.sePuede ? `<button type="button" class="btn pri smgrande" data-smup="${id}">Mejorar a +${s.nivel} · ${s.exito} %${s.comprado ? ` · ${s.oro.pide} oro` : ''}</button>` : `<p class="smfalta">${s.falta}</p>`}${s.compra && !s.comprado ? ofertaHtml(s.compra) : ''}`;
const repararHtml = (o) =>
  o.reparar
    ? `<div class="smrep"><span class="eft ${o.estado}">${textoEfectividad(o)}</span>${o.reparar.falta ? `<p class="smfalta">Reparar cuesta ${o.reparar.costo}: te faltan ${o.reparar.falta} de oro</p>` : `<button type="button" class="btn smbtn" data-smrep="${o.it.id}">Reparar · ${o.reparar.costo} oro</button>`}</div>`
    : '';
const conseguirHtml = (lista) =>
  lista.length
    ? `<div class="smdonde"><h4>Materiales que te faltan y dónde conseguirlos</h4>${lista.map((m) => `<div>${matSvg(m.i, 22)}<p><b>${m.n}</b>${m.donde}.${m.guardados ? `<em>Tienes ${m.guardados} en tu perfil, pero no en la mochila. Cárgalos en el menú antes de entrar a la torre.</em>` : ''}</p></div>`).join('')}</div>`
    : '';
const panelHtml = (o) =>
  o
    ? `<h3>${o.n}${o.nivel ? ` <span>+${o.nivel}</span>` : ''}</h3><small>${o.detalle}</small>${repararHtml(o)}<table class="smcambios">${o.cambios.map((c) => cambioHtml(c, !!o.siguiente)).join('')}</table>${o.siguiente ? suerteHtml(o) + mejoraHtml(o.ref, o.siguiente) : '<p class="smfalta">Ya está en el nivel máximo.</p>'}`
    : `<p class="in">Arrastra un objeto a la casilla del yunque, o ${tactil() ? 'tócalo' : 'haz clic en él'}, para ver cuánto sube.</p><p class="in">Cada nivel, hasta +9, le da +7 % a sus estadísticas; a una piedra, +1 % a su efecto (+0.1 % a la de energía). Lo que lleves puesto en +7 o más suelta rayos: pocos en +7 y muchos en +9. También puedes reparar aquí lo que se gastó.</p>`;

const objetoHtml = ({ ficha: f, siguiente }, elegido) =>
  `<button type="button" class="ig ${f.equipado ? 'eq' : ''} ${f.id === elegido ? 'sel' : ''} ${claseEfectividad(f.estado)} ${siguiente?.sePuede ? 'listo' : ''}" style="--ic:${f.calidad?.c ?? f.it.col}" data-smpon="${f.id}" data-arrastra="${f.id}" title="${f.it.n}${f.mejora ? ' +' + f.mejora : ''} · ${f.tipo} · Nivel ${f.it.lv}${f.equipado ? ' · equipado' : ''}${siguiente?.sePuede ? ' · se puede mejorar' : ''}">${itemSvg(f.it, 38)}<i>Nv ${f.it.lv}</i>${f.mejora ? `<em>+${f.mejora}</em>` : ''}${f.equipado ? '<b>✔</b>' : ''}${barraEfectividad(f)}</button>`;
const piedraHtml = (o, elegido) =>
  `<button type="button" class="ig ${o.ref === elegido ? 'sel' : ''} ${o.siguiente?.sePuede ? 'listo' : ''}" style="--ic:${o.c}" data-smpon="${o.ref}" data-arrastra="${o.ref}" title="${o.n}${o.nivel ? ' +' + o.nivel : ''} · ${o.detalle}${o.siguiente?.sePuede ? ' · se puede mejorar' : ''}">${gemSvg(o.gema, 34)}${o.nivel ? `<em>+${o.nivel}</em>` : ''}${o.tengo > 1 ? `<i>×${o.tengo}</i>` : ''}</button>`;
const piedrasHtml = ({ piedras, hayPuestas }, elegido) =>
  (piedras.length
    ? `<h4 class="fr-sep">Tus piedras de dragón</h4><div class="igrid">${piedras.map((o) => piedraHtml(o, elegido)).join('')}</div>`
    : '') +
  (hayPuestas
    ? '<small class="fr-nota">Las piedras ya puestas en un objeto no suben de nivel: antes tendrías que sacarlas.</small>'
    : '');
const oroHtml = (o) =>
  `<span>Oro: <b>${o.total}</b>${o.deLaMision ? ` <small>(${o.guardado} guardado + ${o.deLaMision} de esta misión)</small>` : ''}</span>`;

function pintar() {
  const s = vm.estado(),
    bajado = document.querySelector('.fr-objetos')?.scrollTop ?? 0;
  abrirVentana(
    TITULO,
    `<div class="smh">${oroHtml(s.oro)}${s.materiales.map((m, i) => `<span>${matSvg(i)} ${m.n}: <b>${m.hay}</b></span>`).join('')}</div>${s.mensaje && !s.resultado ? `<p class="smm">${s.mensaje}</p>` : ''}<div class="fragua"><div class="fr-objetos"><h4>Tus objetos</h4>${s.objetos.length ? `<div class="igrid">${s.objetos.map((o) => objetoHtml(o, s.elegido?.ref)).join('')}</div>` : '<p class="in">Aún no tienes objetos.</p>'}${piedrasHtml(s, s.elegido?.ref)}<small class="fr-nota">Punto verde: ya lo puedes mejorar.</small></div>${escenaHtml(s.elegido, s.resultado ? (s.resultado.exito ? 'alto' : 'triste') : 'quieto')}<div class="fr-panel">${panelHtml(s.elegido)}${conseguirHtml(s.porConseguir)}</div>${s.resultado ? resultadoHtml(s.resultado) : ''}</div>`,
  );
  document.querySelector('.fr-objetos').scrollTop = bajado;
}
const abierta = () => $('enc').style.display !== 'none' && !!$('yunque');
export function abrirHerrero() {
  if (abierta()) return; // pulsar F otra vez no interrumpe la forja
  vm.abrir();
  pintar();
}
function mejorar(id) {
  if (!vm.mejorar(id)) return;
  document.querySelector('.fragua').classList.add('ocupada');
  document.querySelectorAll('.fragua button').forEach((b) => (b.disabled = true));
  $('yunque').scrollIntoView({ block: 'nearest' });
  forjar($('yunque'), {
    sigueAbierta: abierta,
    alTerminar() {
      vm.revelar();
      pintar();
      sonarResultado(vm.estado().resultado.exito);
      document.querySelector('[data-smsigue]').focus({ preventScroll: true });
    },
    // Cerró la ventana antes de tiempo: ya se cobró, así que se le dice cómo quedó.
    alCancelar() {
      toast(vm.estado().mensaje);
      vm.abrir();
    },
  });
}
function cambiar(hecho, sonido) {
  if (!hecho) return;
  if (sonido) sfx(sonido);
  pintar();
}
const poner = (id) => cambiar(vm.poner(id), 'pick');
const quitar = () => cambiar(vm.quitar());
export const materialesGastados = vm.gastado;
export const oroGastado = vm.oroGastado;
export function iniciarHerrero() {
  alPulsar('enc', {
    smrep: (id) => cambiar(vm.reparar(id), 'lvl'),
    smup: mejorar,
    smcompra: () => cambiar(vm.comprar(), 'pick'),
    smnocompra: () => cambiar(vm.comprar(false)),
    smpon: poner,
    smquita: quitar,
    smsigue() {
      vm.seguir();
      pintar();
    },
  });
  arrastrar($('enc'), {
    origen: '[data-arrastra]:not(:disabled)',
    destino: '#yunque',
    alSoltar(id, dentro, { dataset }) {
      if (dataset.de === 'casilla') {
        if (!dentro) quitar();
      } else if (dentro) poner(id);
    },
  });
}
