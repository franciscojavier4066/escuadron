export const $ = (id) => document.getElementById(id);
export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Texto seguro donde [Q] se ve como una tecla.
export const teclas = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>');
