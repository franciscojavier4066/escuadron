import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { abrirVentana, subirVentana } from '../../comun/ventana.js';
import { combinaciones } from '../../hud/combinaciones/modelo.js';
import { perfil } from '../perfil.js';
import { fichasDe } from './buscador/fichas.js';
import { pintarResultados } from './buscador/resultados.js';
import { comoSeJuega } from './como-se-juega.js';
import { heroes } from './heroes.js';
import { mapas, monstruos } from './mundo.js';
import { mascotas } from './mascotas.js';
import { calidades, objetos, piedras } from './objetos.js';
import { herrero, otros, pasivas } from './partida.js';
import { reliquias } from './reliquias.js';
import { setDragon, setHielo } from './sets.js';
import { crearEnciclopediaVM } from './viewmodel.js';

const vm = crearEnciclopediaVM({
  leer: perfil.leer,
  leerCombinaciones: () => combinaciones.estado().filas,
  leerEvoluciones: () => combinaciones.estado().evoluciones.filas,
});
const SECCIONES = {
  jug: comoSeJuega,
  hero: heroes,
  obj: objetos,
  mej: calidades,
  drag: setDragon,
  hie: setHielo,
  pie: piedras,
  her: herrero,
  mon: monstruos,
  map: mapas,
  rel: reliquias,
  masc: mascotas,
  otr: otros,
  sv: pasivas,
};

let fichas = null; // se arman en la primera búsqueda de cada vez que se abre

function abrirEnciclopedia(pestana) {
  vm.abrir(pestana);
  const s = vm.estado();
  abrirVentana(
    'Enciclopedia',
    SECCIONES[s.abierta](s),
    s.pestanas.map((t) => `<button type="button" data-et="${t.id}" class="${t.abierta ? 'on' : ''}">${t.n}</button>`).join(''),
  );
  $('encBusca').hidden = false;
  $('encQ').value = '';
  marcarBusqueda(false);
  subirVentana();
}
// En el celular las pestañas se esconden mientras se busca, para que quepan los resultados.
function marcarBusqueda(buscando) {
  $('encBorrar').hidden = !$('encQ').value;
  $('encTabs').classList.toggle('buscando', buscando);
}
function borrarBusqueda() {
  $('encQ').value = '';
  alBuscar();
}
function alBuscar() {
  const s = vm.estado(),
    consulta = $('encQ').value.trim();
  fichas ??= s.pestanas.flatMap((t) => fichasDe(t.id, SECCIONES[t.id](s)));
  const r = vm.buscar(fichas, consulta);
  for (const b of $('encTabs').children) b.classList.toggle('on', !r && b.dataset.et === s.abierta);
  marcarBusqueda(!!r);
  if (r) pintarResultados($('encC'), r, consulta);
  else $('encC').innerHTML = SECCIONES[s.abierta](s);
  subirVentana();
}
export function iniciarEnciclopedia() {
  $('encBtn').addEventListener('click', () => {
    fichas = null;
    abrirEnciclopedia();
  });
  $('encQ').addEventListener('input', alBuscar);
  $('encQ').addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !e.target.value) return;
    // El primer Escape borra lo escrito; el segundo cierra la ventana.
    e.preventDefault();
    e.stopPropagation();
    borrarBusqueda();
  });
  $('encBorrar').addEventListener('click', borrarBusqueda);
  // Enter guarda el teclado del celular para ver los resultados.
  $('encBusca').addEventListener('submit', (e) => {
    e.preventDefault();
    $('encQ').blur();
  });
  alPulsar('enc', { et: abrirEnciclopedia });
}
