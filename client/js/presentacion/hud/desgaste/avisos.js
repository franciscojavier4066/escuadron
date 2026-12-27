import { G } from '../../partida/estado.js';
import { sfx } from '../../sonido/efectos.js';
import { anotar } from '../registro/vista.js';
import { crearDesgasteVM } from './viewmodel.js';

const vm = crearDesgasteVM();
// `objetos`: los de la barra de la partida (vistaBarra).
export function avisarDesgaste(objetos) {
  const avisos = vm.revisar(G.mid, objetos);
  avisos.forEach(anotar);
  if (avisos.some((a) => a.importante)) sfx('no');
}
