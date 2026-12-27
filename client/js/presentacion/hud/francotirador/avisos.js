import { toast } from '../../comun/toast.js';
import { G, idx } from '../../partida/estado.js';
import { sfx } from '../../sonido/efectos.js';
import { anotar } from '../registro/vista.js';
import { crearAlertaFrancoVM } from './viewmodel.js';

const vm = crearAlertaFrancoVM();
export function avisarFrancotirador() {
  const aviso = vm.revisar(G.mid, G.fr, idx, performance.now() / 1000);
  if (!aviso) return;
  toast(aviso.texto, 2.2);
  anotar(aviso);
  sfx('mira');
}
