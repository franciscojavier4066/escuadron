import { $, esc } from '../comun/dom.js';
import { SLOTC } from '../graficos/figuras.js';
import { gemSvg } from '../graficos/iconos.js';
import { itemSvg } from '../graficos/objetos-iconos.js';

const tarjetaHtml = (t) =>
  `<div class="rsc" style="--c:${t.c}"><b>${t.v}${t.de ? ` <small style="font-size:12px;color:#fca5a5">de ${t.de}</small>` : ''}</b><span>${t.n}</span></div>`;
const objetoHtml = ({ it, calidad }) =>
  `<span class="ritem" title="${esc(it.n)}">${itemSvg(it, 30)}<small style="color:${calidad?.c ?? 'var(--ink)'}">${esc(it.n)}${calidad ? ' · ' + calidad.n : ''}</small></span>`;
const materialHtml = (m) => `<span class="rmat">${m.piedra ? gemSvg(m.piedra, 16) : ''}${m.texto}</span>`;
const companeroHtml = (c, i) =>
  `<div style="--c:${SLOTC[i]}"><b>${esc(c.nombre)}</b><span>${esc(c.nota)}</span><i style="width:${c.ancho}%"></i></div>`;
const encargoHtml = (e) =>
  `<span class="rmat" style="color:${e.cumplido ? '#4ade80' : '#fca5a5'}">${esc(e.texto)}</span>${e.premios.map((t) => `<span class="rmat">${t}</span>`).join('')}`;
const seccion = (titulo, clase, html) => `<h4 class="rh">${titulo}</h4><div class="${clase}">${html}</div>`;

export function mostrarResumen(s) {
  $('overT').textContent = s.titulo;
  $('overT').style.color = s.ganada ? '#4ade80' : '#ff8a8f';
  $('overS').textContent = s.texto;
  $('back').textContent = s.salir;
  $('res').innerHTML = [
    s.encargo ? seccion('📋 Encargo', 'ritems', encargoHtml(s.encargo)) : '',
    seccion('Tu resumen', 'rsg', s.tarjetas.map(tarjetaHtml).join('')),
    seccion(
      'Objetos obtenidos',
      'ritems',
      s.objetos.map(objetoHtml).join('') || '<span class="empty">No conseguiste objetos esta vez.</span>',
    ),
    s.materiales.length ? seccion('Materiales', 'ritems', s.materiales.map(materialHtml).join('')) : '',
    s.equipo.length ? seccion('Equipo', 'rteam', s.equipo.map(companeroHtml).join('')) : '',
    '<p class="rnote">El daño de quemaduras, veneno y reflejo cuenta como verdadero. Soportes y magos hacen daño mágico; los demás roles, físico.</p>',
  ].join('\n  ');
  $('over').style.display = 'grid';
  $('overC').scrollTop = 0; // cada misión empieza a leerse desde arriba
}
