import { guardar, leer } from '../almacen.js';
import { alAvisar, avisar } from '../avisos.js';
import { ponerPerfil, prof } from '../perfil-repositorio.js';
import { FIREBASE } from './configuracion.js';
import { crearCuenta } from './cuenta.js';
import { conectarFirebase } from './firebase.js';

// La cuenta de este juego, o null donde no se puede usar. Avisa «cuenta» cada vez que cambia algo.
export function abrirCuenta({ puedeReemplazar }) {
  if (!FIREBASE) return null;
  const cuenta = crearCuenta({
    conectar: () => conectarFirebase(FIREBASE),
    almacen: { leer, guardar },
    perfil: { leer: () => prof, poner: ponerPerfil },
    puedeReemplazar,
    alCambiar() {
      const s = cuenta.estado();
      avisar('guardado', s.fase === 'dentro' && s.guardado === 'listo');
      avisar('cuenta');
    },
  });
  alAvisar('perfilGuardado', () => cuenta.tocar());
  return cuenta;
}
