import { mascotaDe, textoBonoMascota } from '../../../dominio/mascotas/catalogo.js';
import { mascotaImg } from '../../graficos/mascotas-sprites.js';

// La mascota que va con el héroe, junto a su silueta. La comparten el menú y el inventario de la partida.
export function mascotaPuesta(M, nivel, conHambre = false) {
  return { mundo: M.mundo, n: M.n, c: M.col, nivel, bono: textoBonoMascota(M, nivel), conHambre };
}
// La que el jugador eligió en la sección Héroe, o null.
export function mascotaPerfil(p) {
  const { lleva, tiene } = p.masc;
  return tiene[lleva] ? mascotaPuesta(mascotaDe(lleva), tiene[lleva].nv, !tiene[lleva].com) : null;
}
export function mascotaHtml(m, enPartida) {
  if (!m) return '';
  const etiqueta = enPartida ? 'div' : 'button',
    nota = `${m.conHambre ? ' · tiene hambre: no irá contigo' : ''}${enPartida ? '' : ' · ver mascotas'}`,
    texto = `${m.n} · nivel ${m.nivel} · ${m.bono}${nota}`;
  return `<${etiqueta} class="dmasc ${m.conHambre ? 'hambre' : ''}" ${enPartida ? 'role="img"' : 'type="button" data-mascota="1"'} style="--c:${m.c}" title="${texto}" aria-label="${texto}"><img src="${mascotaImg(m.mundo).toDataURL()}" width="48" height="48" alt=""><i>${m.conHambre ? 'Hambre' : `Nv ${m.nivel}`}</i></${etiqueta}>`;
}
