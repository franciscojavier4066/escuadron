import { $ } from '../../comun/dom.js';
import { abrirVentana, subirVentana } from '../../comun/ventana.js';
import { perfil } from '../perfil.js';
import { crearLogrosVM } from './viewmodel.js';

const vm = crearLogrosVM(perfil);

const logroHtml = (a) =>
  `<div class="ach ${a.conseguido ? 'ok' : ''}"><div class="ai">${a.icono}</div><div style="flex:1;min-width:0"><b>${a.n}</b><small>${a.d}</small><div class="apb"><i style="width:${a.porcentaje}%"></i></div><small>${a.nota}</small></div></div>`;

function abrirLogros() {
  const s = vm.estado();
  abrirVentana(
    'Logros',
    `<p class="in">Llevas <b>${s.conseguidos} de ${s.total}</b> logros. Cada logro te da oro una sola vez, cuando termina la misión en la que lo consigues. Los subjefes y jefes cuentan para todo el equipo que siga en la partida.</p>` +
      s.grupos.map((g) => `<h4>${g.n}</h4><div class="achg">${g.logros.map(logroHtml).join('')}</div>`).join(''),
  );
  subirVentana();
}
export const iniciarLogros = () => $('achBtn').addEventListener('click', abrirLogros);
