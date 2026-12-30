import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { abrirVentana, subirVentana } from '../../comun/ventana.js';
import { combinaciones } from '../../hud/combinaciones/modelo.js';
import { perfil } from '../perfil.js';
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

function abrirEnciclopedia(pestana) {
  vm.abrir(pestana);
  const s = vm.estado();
  abrirVentana(
    'Enciclopedia',
    SECCIONES[s.abierta](s),
    s.pestanas.map((t) => `<button type="button" data-et="${t.id}" class="${t.abierta ? 'on' : ''}">${t.n}</button>`).join(''),
  );
  subirVentana();
}
export function iniciarEnciclopedia() {
  $('encBtn').addEventListener('click', () => abrirEnciclopedia());
  alPulsar('enc', { et: abrirEnciclopedia });
}
