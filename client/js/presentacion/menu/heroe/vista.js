import { alPulsar } from '../../comun/clics.js';
import { $ } from '../../comun/dom.js';
import { heroImg } from '../../graficos/heroes-sprites.js';
import { alCambiarPerfil, perfil } from '../perfil.js';
import { crearHeroeVM } from './viewmodel.js';

const vm = crearHeroeVM(perfil);
const ESPERA_NOMBRE = 500; // se guarda cuando deja de escribir

export function pintarHeroe() {
  const s = vm.estado();
  $('roleBtns').innerHTML = s.roles
    .map(
      (r) =>
        `<button type="button" data-r="${r.id}" aria-pressed="${r.elegido}">${heroImg(r.figura, 1.9)}${r.n}<small>${r.d}</small></button>`,
    )
    .join('');
  $('heroBtns').innerHTML = s.heroes
    .map(
      (h) =>
        `<button type="button" data-h="${h.id}" aria-pressed="${h.elegido}"><span style="float:left;margin-right:8px">${heroImg(h.id, 1.6)}</span><b>${h.n}</b><small>${h.pasiva[0]}: ${h.pasiva[1]}</small></button>`,
    )
    .join('');
  $('kit').innerHTML =
    `<div><kbd>P</kbd><span><b>Pasiva · ${s.pasiva[0]}</b>${s.pasiva[1]}</span></div><div><kbd>🖱</kbd><span><b>Ataque básico</b>${s.basico}</span></div>` +
    s.habilidades
      .map(
        (a) => `<div class="${a.definitiva ? 'ult' : ''}"><kbd>${a.tecla}</kbd><span><b>${a.titulo}</b>${a.texto}</span></div>`,
      )
      .join('');
}
export const pintarNombre = () => ($('pname').value = vm.estado().nombre);

// `alElegir` repinta el escuadrón, donde sale el nombre y el héroe.
export function iniciarHeroe(alElegir) {
  let espera = 0;
  pintarNombre();
  $('pname').addEventListener('input', (e) => {
    vm.escribirNombre(e.target.value);
    clearTimeout(espera);
    espera = setTimeout(() => {
      vm.confirmarNombre();
      alElegir();
    }, ESPERA_NOMBRE);
  });
  alPulsar('heroBtns', {
    h: (id) => {
      vm.elegirHeroe(id);
      alElegir();
    },
  });
  alPulsar('roleBtns', {
    r: (id) => {
      vm.elegirRol(id);
      alElegir();
    },
  });
  alCambiarPerfil(pintarHeroe);
}
