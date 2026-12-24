import { clamp } from '../../../dominio/comun/util.js';
import { WORLDS } from '../../../dominio/mundos/mundos.js';

// Quién manda en la sala y qué eligió: el primero en estar listo es el anfitrión.
export function eleccion({ yo, miId, listos }) {
  const anfitrion = listos[0],
    esOtro = !!anfitrion && anfitrion.peer !== miId,
    wm = esOtro && Array.isArray(anfitrion.s.wm) ? anfitrion.s.wm : yo.wm;
  return {
    anfitrion,
    soyAnfitrion: !!anfitrion && !esOtro,
    puedoElegir: !esOtro,
    dificultad: esOtro ? clamp(anfitrion.s.df | 0, 0, 3) : yo.df | 0,
    mundo: WORLDS[wm[0]] ? wm[0] : 0,
    mapa: wm[1] | 0,
  };
}
