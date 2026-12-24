import { prof } from '../../datos/perfil-repositorio.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { ITEM } from '../../dominio/objetos/catalogo.js';
import { $, esc } from '../comun/dom.js';

export function renderHist() {
  const t = prof.tot;
  $('tot').innerHTML =
    `<div><b>${t.m}</b><span>Misiones</span></div><div><b>${t.win}</b><span>Victorias</span></div><div><b>${t.best}</b><span>Mejor zona</span></div><div><b>${t.k}</b><span>Monstruos</span></div>`;
  $('hist').innerHTML = prof.hist.length
    ? `<div class="scroll"><table><thead><tr><th>Fecha</th><th>Rol</th><th>Resultado</th><th>Zona</th><th>Nivel</th><th>Monstruos</th><th>Oro</th><th>Objetos</th></tr></thead><tbody>${prof.hist.map((h) => `<tr><td>${esc(h.d)}</td><td>${esc(ROLES[h.rl]?.n || '')}</td><td>${esc(h.r)}</td><td>${+h.w || 0}</td><td>${+h.lvl || 1}</td><td>${+h.k || 0}</td><td>${+h.g || 0}</td><td>${(h.it || []).map((id) => esc(ITEM[id]?.n || id)).join(', ') || '—'}</td></tr>`).join('')}</tbody></table></div>`
    : '<p class="empty">Sin misiones todavía.</p>';
}
