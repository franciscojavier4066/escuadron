import { HECHIZOS } from '../hechizos/catalogo.js';
import { MASCOTAS } from '../mascotas/catalogo.js';
import { WORLDS } from '../mundos/mundos.js';
import { ITEM } from '../objetos/catalogo.js';
import { SVP } from '../partida/pasivas-catalogo.js';
import { nivelDe } from './nivel.js';
import { defProf } from './perfil.js';
import { SIN_HUECO } from './piedras.js';

// Qué hacer cuando el progreso de este aparato y el de la nube no coinciden.

// Cuánto contenido conoce esta versión del juego. Una versión vieja borraría del perfil los objetos que no conoce,
// y las piedras puestas en los huecos que no sabe que se abren.
export const CATALOGO = [HECHIZOS, MASCOTAS, SVP, Object.keys(ITEM), SIN_HUECO, ...WORLDS.map((W) => W.maps || [])].reduce(
  (n, lista) => n + lista.length,
  0,
);

// Nadie pierde nada si se reemplaza: no ha jugado, comprado ni gastado.
export function esNuevo(p) {
  const d = defProf();
  return !p.tot.m && !p.exp && p.gold === d.gold && p.slots === d.slots && !Object.keys(p.items).length;
}

// `huella`: con qué cuenta y en qué revisión quedó este aparato la última vez, y si tiene cambios sin subir (`sucio`).
// `nube`: lo guardado en la cuenta, o null. Responde 'nada', 'subir', 'bajar', 'elegir' o 'actualizar'.
export function decidir({ uid, aparato, local, nube, huella }) {
  const mia = huella?.uid === uid;
  // Cuenta sin progreso: se estrena con el de aquí, salvo que sea de otra cuenta.
  if (!nube) return huella && !mia && !esNuevo(local) ? 'elegir' : 'subir';
  if (nube.catalogo > CATALOGO) return 'actualizar';
  if (mia && nube.rev === huella.rev) return huella.sucio ? 'subir' : 'nada';
  // Lo último lo subió este aparato, aunque no llegó a enterarse (se cortó la conexión).
  if (mia && nube.aparato === aparato) return 'subir';
  if ((mia && !huella.sucio) || esNuevo(local)) return 'bajar';
  return 'elegir';
}

// Lo que se enseña de cada progreso para poder elegir.
export const resumirProgreso = (p) => ({
  nombre: p.name,
  nivel: nivelDe(p.exp).nivel,
  oro: p.gold,
  objetos: Object.keys(p.items).length,
  misiones: p.tot.m,
});
