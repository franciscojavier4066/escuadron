import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { conTecla, tactil } from '../../comun/tactil.js';
import { toast } from '../../comun/toast.js';
import { abrirPanel, alCerrarPanel, cerrarPanel } from '../paneles.js';
import { filasHtml } from './filas.js';
import { combinaciones } from './modelo.js';

function pintar() {
  const { abierto, filas, total, descubiertas } = combinaciones.estado(),
    el = $('gcomb'),
    n = $('combn');
  if (n) n.textContent = `${descubiertas}/${total}`;
  el.style.display = abierto ? 'block' : 'none';
  if (!abierto) return;
  const h = `<div class="gsh"><b>Combinaciones</b><span>${descubiertas}/${total}</span><button type="button" data-cbx="1">${conTecla('Cerrar', 'C')}</button></div><p class="sub">Sube dos pasivas del <b>?</b> a nivel III. Si hacen pareja, se unen en una más fuerte y queda anotada aquí para siempre.</p>${filasHtml(filas)}`;
  if (el._h !== h) {
    el._h = h;
    el.innerHTML = h;
  }
}
export function alternarCombinaciones() {
  if (combinaciones.alternar()) abrirPanel('gcomb');
  pintar();
}
// El HUD la llama con el estado del jugador; st[38][1] son sus combinaciones activas.
export function mostrarCombinaciones(st) {
  const nuevas = combinaciones.observar(st[38]?.[1]);
  if (nuevas.length) toast(`★ ¡Combinación descubierta! ${nuevas.join(' y ')} · mírala ${tactil() ? 'en ✦' : 'con C'}`, 3.5);
  pintar();
}
export function iniciarCombinaciones() {
  alCerrarPanel('gcomb', () => {
    combinaciones.cerrar();
    pintar();
  });
  alPulsar('gcomb', { cbx: () => cerrarPanel('gcomb') });
}
