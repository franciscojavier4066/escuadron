import { heroImg } from '../../graficos/heroes-sprites.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';
import { barraEfectividad, claseEfectividad, textoEfectividad } from './efectividad.js';
import { mascotaHtml } from './mascota.js';

// Silueta del héroe con sus casillas. La comparten el menú y el inventario de la partida.
const LUGAR = {
  casco: 'grid-column:1;grid-row:1',
  arma: 'grid-column:1;grid-row:2',
  guantes: 'grid-column:1;grid-row:3',
  cinturon: 'grid-column:1;grid-row:4',
  amuleto: 'grid-column:3;grid-row:1',
  mano: 'grid-column:3;grid-row:2',
  anillo: 'grid-column:3;grid-row:3',
  capa: 'grid-column:3;grid-row:4',
  armadura: 'grid-column:2;justify-self:start;grid-row:4',
  botas: 'grid-column:2;justify-self:end;grid-row:4',
};
function casillaHtml(c, enPartida) {
  const lugar = LUGAR[c.k];
  if (!c.it) {
    const etiqueta = enPartida ? 'div' : 'button',
      accion = enPartida ? 'vacío' : 'ver cuáles tienes';
    return `<${etiqueta} class="dc emp" ${enPartida ? '' : `type="button" data-hueco="${c.k}"`} style="${lugar}" title="${c.tipo[0].toUpperCase() + c.tipo.slice(1)}: ${accion}"><span>${c.tipo}</span></${etiqueta}>`;
  }
  const { it, mejora, calidad, activa } = c,
    nota = !enPartida ? ' · clic para quitar' : activa ? ' · activo' : ' · se activa en nivel ' + it.lv;
  return `<button type="button" class="dc on ${activa ? '' : 'off'} ${enPartida && activa && c.estado !== 'nula' ? 'lit' : ''} ${claseEfectividad(c.estado)}" style="${lugar};--ic:${calidad?.c ?? it.col}" ${enPartida ? '' : `data-un="${it.id}"`} title="${it.n}${mejora ? ' +' + mejora : ''}${calidad ? ' ' + calidad.n : ''} · ${c.tipo} · Nivel ${it.lv} · ${textoEfectividad(c)}${nota}">${itemSvg(it, 40)}<i>Nv ${it.lv}</i>${mejora ? `<em>+${mejora}</em>` : ''}${barraEfectividad(c)}</button>`;
}

// `heroe`: { id, aspecto, mascota }, quién es, lo que se le ve puesto y la mascota que va con él (o null).
export function siluetaHtml(casillas, heroe, enPartida = false) {
  const [armadura, botas] = [casillas.at(-2), casillas.at(-1)];
  return `<div class="doll">${casillas
    .slice(0, -2)
    .map((c) => casillaHtml(c, enPartida))
    .join(
      '',
    )}<div class="dhero" style="grid-column:2;grid-row:1/4">${heroImg(heroe.id, enPartida ? 3.6 : 4.6, heroe.aspecto)}</div>${mascotaHtml(heroe.mascota, enPartida)}${casillaHtml(armadura, enPartida)}${casillaHtml(botas, enPartida)}</div>`;
}
