export const $ = (id) => document.getElementById(id);
export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Texto seguro donde [Q] se ve como una tecla.
export const teclas = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>');
// Cambia el contenido solo si es distinto, para no perder el foco ni gastar de más.
export function pintarSiCambia(id, html) {
  const el = $(id);
  if (el._h === html) return;
  el._h = html;
  el.innerHTML = html;
}
