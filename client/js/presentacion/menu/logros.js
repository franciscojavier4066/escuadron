import { prof } from '../../datos/perfil-repositorio.js';
import { ACH, ACHD, achVal } from '../../dominio/perfil/logros.js';
import { $ } from '../comun/dom.js';

function achHtml() {
  const ok = ACH.filter((a) => prof.ach[a.id]).length,
    G = [
      ['Enemigos derrotados', ['k']],
      ['Enemigos gigantes', ['s', 'F', 'J', 'D', 'Y', 'A', 'g']],
      ['Victorias', ['w']],
    ];
  return (
    `<p class="in">Llevas <b>${ok} de ${ACH.length}</b> logros. Cada logro te da oro una sola vez, cuando termina la misión en la que lo consigues. Los subjefes y jefes cuentan para todo el equipo que siga en la partida.</p>` +
    G.map(
      ([h, cs]) =>
        `<h4>${h}</h4><div class="achg">` +
        ACH.filter((a) => cs.includes(a.c))
          .map((a) => {
            const d = prof.ach[a.id],
              v = Math.min(a.n, achVal(a, prof));
            return `<div class="ach ${d ? 'ok' : ''}"><div class="ai">${a.i}</div><div style="flex:1;min-width:0"><b>${a.t}</b><small>${ACHD[a.c](a.n)}</small><div class="apb"><i style="width:${Math.round((v / a.n) * 100)}%"></i></div><small>${d ? '✓ Conseguido el ' + new Date(d).toLocaleDateString('es-MX') : v.toLocaleString('es-MX') + ' de ' + a.n.toLocaleString('es-MX')} · ${a.g} oro</small></div></div>`;
          })
          .join('') +
        '</div>',
    ).join('')
  );
}
export function openAch() {
  $('enc').querySelector('.ench b').textContent = 'Logros';
  $('encTabs').innerHTML = '';
  $('encC').innerHTML = achHtml();
  $('encC').scrollTop = 0;
  $('enc').style.display = 'flex';
}
