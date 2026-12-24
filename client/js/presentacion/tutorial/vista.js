import { $, esc } from '../comun/dom.js';

// Pinta el panel del tutorial y marca en la barra lo que hay que usar (body[data-tuto]).
let pintado = '';
const teclas = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>');

export function pintarPanel(v) {
  const clave = JSON.stringify(v);
  if (clave === pintado) return;
  pintado = clave;
  const el = $('tuto');
  if (!v) {
    el.style.display = 'none';
    delete document.body.dataset.tuto;
    return;
  }
  document.body.dataset.tuto = v.foco;
  el.className = `hud${v.fin ? ' fin' : ''}${v.cumplido ? ' bien' : ''}`;
  el.innerHTML =
    `<small>${esc(v.etiqueta)}</small><b>${v.cumplido ? '✔ ' : ''}${esc(v.titulo)}</b>` +
    (v.texto ? `<p>${teclas(v.texto)}</p>` : '') +
    (v.lista.length ? `<ul>${v.lista.map((x) => `<li>${teclas(x)}</li>`).join('')}</ul>` : '') +
    (v.contador ? `<em>${esc(v.contador)}</em>` : '') +
    (v.progreso == null ? '' : `<div class="hpb"><i style="width:${Math.round(v.progreso * 100)}%"></i></div>`) +
    (v.acciones.length
      ? `<div class="tub">${v.acciones
          .map(
            (a) =>
              `<button type="button" class="${a.principal ? 'btn pri' : 'btn'}" data-tuto-ac="${a.id}">${esc(a.texto)}</button>`,
          )
          .join('')}</div>`
      : '');
  el.style.display = 'block';
}
export function pintarOferta() {
  $('enc').querySelector('.ench b').textContent = '¿Primera vez aquí?';
  $('encTabs').innerHTML = '';
  $('encC').innerHTML =
    '<p class="in">Aprende a moverte, atacar, subir tus habilidades y curarte en una práctica corta. No puedes perder y puedes salir cuando quieras.</p>' +
    '<div class="tub"><button type="button" class="btn pri" data-tuto-ac="empezar">Empezar tutorial</button>' +
    '<button type="button" class="btn" data-tuto-ac="despues">Ahora no</button></div>' +
    '<p class="in" style="margin-top:12px">Lo encuentras siempre en el menú, en el botón 🎓 Tutorial.</p>';
  $('enc').style.display = 'flex';
}
export function cerrarOferta() {
  $('enc').style.display = 'none';
}
