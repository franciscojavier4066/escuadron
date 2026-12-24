import { prof, saveProf } from '../../../datos/perfil-repositorio.js';
import { crearCombinacionesVM } from './viewmodel.js';

// El mismo ViewModel sirve al panel de la partida y a la Enciclopedia.
export const combinaciones = crearCombinacionesVM({
  leer: () => prof.comb,
  guardar: (comb) => {
    prof.comb = comb;
    saveProf();
  },
});
