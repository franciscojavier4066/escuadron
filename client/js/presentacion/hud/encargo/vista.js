import { prof } from '../../../datos/perfil-repositorio.js';
import { encargoAceptado } from '../../../dominio/perfil/encargos.js';
import { $ } from '../../comun/dom.js';
import { toast } from '../../comun/toast.js';
import { G, idx } from '../../partida/estado.js';
import { sfx } from '../../sonido/efectos.js';
import { anotar } from '../registro/vista.js';
import { crearAvisosEncargoVM, vistaEncargo } from './viewmodel.js';

const avisos = crearAvisosEncargoVM();

export function pintarEncargo() {
  if (G.st !== 'play') return; // al terminar ya se cobró
  const E = encargoAceptado(prof),
    v = vistaEncargo(E, G, G.pl[idx]),
    el = $('encargo');
  if (el.textContent !== v.texto) el.textContent = v.texto;
  el.className = v.estado;
  const aviso = avisos.revisar(G.mid, E, v);
  if (!aviso) return;
  anotar(aviso);
  if (!aviso.corto) return;
  toast(aviso.corto, 3);
  sfx('lvl');
}
