import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { alimentoImg, gemaImg, huevoImg, mascotaImg } from '../../graficos/mascotas-sprites.js';
import { mostrarMensaje } from '../mensaje.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { irA } from '../pestanas/vista.js';
import { suerteHtml } from './suerte.js';
import { crearMascotasVM } from './viewmodel.js';

const vm = crearMascotasVM(perfil);
const img = (lienzo, lado, clase = '') =>
  `<img src="${lienzo.toDataURL()}" width="${lado}" height="${lado}" alt="" class="${clase}">`;

const despensaHtml = (s) =>
  `<div class="mad"><span>${img(alimentoImg(), 30)}<b>${s.alimento}</b> de alimento</span><button type="button" class="btn sec" data-compra="1" ${s.puedeComprar ? '' : 'disabled'}>Comprar 1 · ${s.precio} oro</button><span>${img(gemaImg(), 30)}<b>${s.gemas}</b> gemas de astucia</span></div>`;
const cabezaHtml = (f, figura) => `<div class="mac">${figura}<div><b>${f.n}</b><small>${f.bono}</small></div></div><p>${f.d}</p>`;
const faltaHtml = (f) =>
  `<div class="maf falta" style="--c:${f.c}">${cabezaHtml(f, img(mascotaImg(f.mundo), 60))}<small>${f.donde}</small></div>`;
const huevoHtml = (f) =>
  `<div class="maf huevo" style="--c:${f.c}">${cabezaHtml(f, img(huevoImg(f.mundo), 60, 'tiembla'))}<small>${f.donde}</small><div class="mab"><button type="button" class="btn" data-abre="${f.mundo}">Abrir huevo</button></div></div>`;
const suyaHtml = (f) =>
  `<div class="maf ${f.vaContigo ? 'on' : ''}" style="--c:${f.c}">${cabezaHtml(f, img(mascotaImg(f.mundo), 60))}
<div class="man" role="img" aria-label="Nivel ${f.nivel} de ${f.niveles.length}"><span>Nivel ${f.nivel}</span>${f.niveles.map((x) => `<i class="${x ? 'on' : ''}"></i>`).join('')}</div>
<div class="mah ${f.conHambre ? 'vacia' : ''}"><i style="width:${f.llena}%"></i><span>${f.conHambre ? 'Tiene hambre: no irá contigo' : `Llena para ${f.misiones} ${f.misiones === 1 ? 'misión' : 'misiones'}`}</span></div>
<div class="mab"><button type="button" class="btn" data-lleva="${f.mundo}" aria-pressed="${f.vaContigo}">${f.vaContigo ? '✓ Va contigo' : 'Llevar'}</button><button type="button" class="btn sec" data-come="${f.mundo}" ${f.puedeComer ? '' : 'disabled'}>${f.comer}</button><button type="button" class="btn sec ancho" data-sube="${f.mundo}" ${f.puedeSubir ? '' : 'disabled'}>${f.subir}</button></div>${f.siguiente ? `<small>${f.falta || `Siguiente: ${f.siguiente}`}</small>` : ''}</div>`;
const HTML = { falta: faltaHtml, huevo: huevoHtml, tiene: suyaHtml };

export function pintarMascotas() {
  const s = vm.estado();
  $('mascotas').innerHTML =
    `${despensaHtml(s)}${suerteHtml(s.suerte, s.objetos)}<div class="mag">${s.fichas.map((f) => HTML[f.estado](f)).join('')}</div>`;
}
// Abre la sección Héroe justo en las mascotas.
export function verMascotas() {
  irA('heroe');
  $('mascotas').parentElement.scrollIntoView();
}
export function iniciarMascotas() {
  alPulsar('mascotas', {
    abre: (mundo) => mostrarMensaje(vm.abrir(mundo)),
    lleva: (mundo) => mostrarMensaje(vm.alternar(mundo)),
    come: (mundo) => mostrarMensaje(vm.alimentar(mundo)),
    sube: (mundo) => mostrarMensaje(vm.subir(mundo)),
    compra: () => mostrarMensaje(vm.comprar()),
  });
  alCambiarPerfil(pintarMascotas);
}
