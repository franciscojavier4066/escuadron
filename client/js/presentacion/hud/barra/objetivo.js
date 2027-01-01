import { DIF } from '../../../dominio/mundos/dificultad.js';
import { CURM, ZH, ZN } from '../../../dominio/mundos/mapa.js';
import { guaridaDe } from '../../../dominio/mundos/guaridas.js';
import { oleadasDe } from '../../../dominio/mundos/terreno/arena.js';
import { eclipseEn } from '../../../dominio/mundos/terreno/eclipse.js';
import { vientoEn } from '../../../dominio/mundos/terreno/viento.js';
import { descargaEn } from '../../../dominio/mundos/terreno/rayos.js';
import { subjefeDe } from '../../../dominio/mundos/poblacion.js';
import { MON } from '../../../dominio/mundos/monstruos.js';
import { WORLDS } from '../../../dominio/mundos/mundos.js';
import { leerJugador } from '../../../dominio/partida/leer-resumen.js';
import { leerVigilia } from '../../../dominio/partida/vigilia/leer.js';
import { tareaVigilia } from '../vigilia/viewmodel.js';
import { TWN } from '../../../dominio/partida/torre.js';
import { conA } from '../../../dominio/comun/frases.js';
import { tareaCorta } from './objetivo-corto.js';

// Texto de arriba: qué tiene que hacer el equipo ahora. `G` es la partida, `y` la altura del héroe en el mapa.
const SEGUNDOS_PRACTICA = 180;

function enfrentamiento(G, idx) {
  if (G.ps.length < 2)
    return `Práctica de enfrentamiento: aguanta ${Math.max(0, SEGUNDOS_PRACTICA - (G.pvt | 0))} s · Cuidado con lo que cae`;
  const jugadores = G.pl.map(leerJugador),
    vivos = jugadores.filter((j) => !j.caido && !j.salio).length;
  return `Enfrentamiento · Quedan ${vivos} héroes · Eliminaste a ${jugadores[idx].eliminados} · El último en pie gana`;
}
function retoSellos(puestos, sellos, idx) {
  const mio = sellos.find((s) => s[2] === idx);
  if (!mio) return `lleva los sellos al altar (${puestos}/${sellos.length})`;
  return mio[3] ? `aguanta en el altar: ${mio[3]} %` : '¡llevas un sello! Corre al altar, te persiguen';
}
function pisoTorre([piso, tipo, quedan], sellos = [], idx) {
  const titulo = `Piso ${piso + 1}/7 · ${TWN[tipo] || ''}`;
  if (quedan < 0) return titulo + ': avanza para empezar';
  const retos = [
    `quedan ${quedan} monstruos`,
    'derrota al Caballero que lleva la llave',
    `aguanta ${quedan} s`,
    `quedan ${quedan} obeliscos en pie`,
    retoSellos(quedan, sellos, idx),
    `sepáralos, juntos se curan (quedan ${quedan})`,
    'derrótalo para que aparezca el herrero',
  ];
  return `${titulo}: ${retos[tipo]}`;
}
const conJefe = (G) => WORLDS[G.wd | 0]?.maps?.[G.mp | 0]?.boss;
const ultimoEnemigo = (G) => (G.cat ? CURM.guarida.jefe : conJefe(G) ? 'el Jefe' : 'el jefe del mapa');
function tarea(G) {
  const zona = G.gz || 0,
    faltaPaso = zona < ZN - 1;
  if (G.wt && G.sm) return '¡Victoria! Habla con el herrero (F) y luego suban a la nave';
  if (G.wt)
    return G.pt
      ? '¡Victoria! Suban a la nave… o entren TODOS al portal, hacia ' + guaridaDe(G.wd)?.la
      : '¡Victoria! Suban a la nave';
  if (G.sl && G.sl[2] < 100) return `Quédate en el círculo de la semilla hasta que florezca: ${G.sl[2]} %`;
  if (CURM.fisuras && G.zp && G.zp[0] < G.zp[1]) return `Rompe las fisuras: ${G.zp[0]}/${G.zp[1]}`;
  if (G.zp && G.zp[0] < G.zp[1])
    return `Explora la zona · ${G.zp[0]}/${G.zp[1]} grupos y sale ${faltaPaso ? 'el subjefe' : ultimoEnemigo(G)}`;
  if (faltaPaso) return `Busca y derrota al subjefe ${zona + 1} para abrir el paso`;
  if (G.cat) return `Busca y derrota ${conA(CURM.guarida.jefe)}`;
  if (conJefe(G)) return 'Busca y derrota al Jefe';
  const ultimo = subjefeDe(CURM, ZN - 1);
  return `Busca y derrota al jefe del mapa: ${ultimo === 'S' ? 'Acechador' : MON[ultimo].n} alfa`;
}
function camara([ola, quedan, , descanso, falta]) {
  const total = oleadasDe(CURM.arena),
    jefe = MON[CURM.arena.jefe].n;
  if (descanso) return ola < total ? `Oleada ${ola + 1} de ${total} en ${falta} s` : `El ${jefe} llega en ${falta} s`;
  if (ola > total) return `Derrota al ${jefe} sin salir del círculo`;
  return `Oleada ${ola} de ${total}: quedan ${quedan} · Quédate dentro del círculo`;
}
// Lo que hay que cuidar en cada mapa.
function peligro(G) {
  const E = eclipseEn(G.ht2 || 0);
  if (E) return E.activa ? '¡Eclipse! Te roban más vida · ' : `Eclipse en ${Math.ceil(E.falta)} s · `;
  if (CURM.altares) return 'Rompe los altares · ';
  if (CURM.ataudes) return 'Ataúdes: rómpelos de lejos · ';
  if (CURM.pozas) return 'Sal de las pozas · ';
  if (CURM.jaulas) return G.ja ? '¡Jaula! Sal del círculo · ' : 'Jaulas: guarda el destello · ';
  if (CURM.rio) return 'Ríos helados: destello (8 s) · ';
  if (CURM.charcos) return 'Charcos tóxicos: no te quedes dentro · ';
  if (CURM.nubes) return 'Nubes de esporas: rodéalas · ';
  if (CURM.pararrayos) return 'Pararrayos: sal del círculo antes del pulso · ';
  const D = descargaEn(G.ht2 || 0);
  if (D) return D.activa ? '¡Descarga! Pégate a una roca · ' : `Descarga en ${Math.ceil(D.falta)} s · `;
  if (CURM.liso) return 'Hielo liso: te deslizas · ';
  if (CURM.grietas) return 'Grietas: rompen tu escudo · ';
  if (CURM.fisuras) return '';
  if (CURM.losas) return 'Losas agrietadas: no te quedes encima · ';
  const V = CURM.viento && vientoEn(G.mid, G.ht2 || 0);
  if (!V) return '';
  if (CURM.viento.electrico)
    return V.activa ? '¡Viento eléctrico! No toques las rocas · ' : `Viento en ${Math.ceil(V.falta)} s · `;
  return V.activa ? `¡Ventisca!${CURM.viento.refugios ? ' Ve a una fogata' : ''} · ` : `Ventisca en ${Math.ceil(V.falta)} s · `;
}
export function textoObjetivo(G, idx, y, tactil = false) {
  if (G.tu) return 'Tutorial';
  const dificultad = G.df && !tactil ? DIF[G.df].n + ' · ' : ''; // en el celular no cabe, y se eligió antes de entrar
  if (CURM.pvp) return dificultad + enfrentamiento(G, idx);
  if (CURM.tower && G.tw && !G.wt) return dificultad + pisoTorre(G.tw, G.se?.[2], idx);
  if (G.vg) return dificultad + (G.wt ? '¡Bastión a salvo! Suban a la nave' : tareaVigilia(leerVigilia(G.vg)));
  if (G.cam && !G.wt) return dificultad + camara(G.cam);
  const zona = Math.min(ZN, Math.max(1, ZN - Math.floor(y / ZH)));
  return dificultad + peligro(G) + (CURM.tower ? 'Piso 7/7 · ' : `Zona ${zona}/${ZN} · `) + (tactil ? tareaCorta(G) : tarea(G));
}
