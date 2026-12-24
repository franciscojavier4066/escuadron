import { prof, saveProf } from '../../datos/perfil-repositorio.js';
import { syncMe } from '../../datos/sala.js';

// Perfil que comparten los ViewModels del menú: leer, guardar y enterarse de los cambios.
const oyentes = [];
export const perfil = {
  leer: () => prof,
  guardar() {
    saveProf();
    syncMe();
    for (const f of oyentes) f();
  },
};
export const alCambiarPerfil = (f) => oyentes.push(f);
