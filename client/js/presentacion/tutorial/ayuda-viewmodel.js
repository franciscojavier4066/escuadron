import { RKI, rkPts } from '../../dominio/heroes/habilidades.js';
import { AYUDA, CONTROLES } from './textos.js';
import { AYUDA_TACTIL, CONTROLES_TACTIL } from './textos-tactil.js';
import { listaTeclas, mejorables } from './viewmodel.js';

// Ayuda dentro de una misión normal, para quien se saltó el tutorial. Recibe datos y devuelve datos.
const ENTRADA = 3.6; // segundos de la entrada en nave: aún no se controla al héroe
const VECES_SUBIR = 4; // subidas de habilidad con las que damos por aprendido cómo se hace
const MUCHOS_PUNTOS = 3;

// Lo que el jugador ya hizo alguna vez: { mover, atacar, usar, avanzar } en 0/1 y `subir`, cuántas veces.
export const SABE_TODO = { mover: 1, atacar: 1, usar: 1, avanzar: 1, subir: VECES_SUBIR };
export const leerSabe = (perfil) => ({ mover: 0, atacar: 0, usar: 0, avanzar: 0, subir: 0, ...perfil.sabe });

export function aprender(sabe, { recorrido, ataco, uso, avanzo, subidas }) {
  return {
    mover: sabe.mover || recorrido > 150 ? 1 : 0,
    atacar: sabe.atacar || ataco ? 1 : 0,
    usar: sabe.usar || uso ? 1 : 0,
    avanzar: sabe.avanzar || avanzo ? 1 : 0,
    subir: Math.min(VECES_SUBIR, sabe.subir + subidas),
  };
}
function pendiente(sabe, { nivel, rangos, hayFlecha }) {
  const teclas = mejorables(nivel, rangos),
    puntos = rkPts(nivel, rangos),
    aprendida = rangos.some((r) => r > 0);
  if (!sabe.mover) return 'mover';
  if (teclas.length && (!aprendida || sabe.subir < VECES_SUBIR || puntos >= MUCHOS_PUNTOS)) return 'mejorar';
  if (!sabe.atacar) return 'atacar';
  if (!sabe.usar && aprendida) return 'usar';
  if (!sabe.avanzar && hayFlecha) return 'avanzar';
  return null;
}
const base = { lista: [], progreso: null, contador: '', cumplido: false, fin: false, acciones: [] };

export function vistaAyuda({ sabe, abierta, teclado, tactil = false, auto, autoh, nivel, rangos, segundos, hayFlecha }) {
  if (segundos < ENTRADA) return null;
  const tecla = tactil ? '' : ' (H)';
  if (abierta)
    return {
      ...base,
      foco: '',
      etiqueta: `Controles · modo ${tactil ? 'Táctil' : teclado ? 'Teclado' : 'Ratón'}`,
      titulo: 'Cómo jugar',
      texto: '',
      lista: (tactil ? CONTROLES_TACTIL : CONTROLES)({ teclado, auto, autoh }),
      acciones: [{ id: 'ayuda', texto: 'Cerrar' + tecla }],
    };
  const id = pendiente(sabe, { nivel, rangos, hayFlecha }),
    porSubir = mejorables(nivel, rangos);
  if (!id)
    return {
      ...base,
      chico: true,
      foco: '',
      etiqueta: '',
      titulo: '',
      texto: '',
      acciones: [{ id: 'ayuda', texto: '❓ Cómo jugar' + tecla }],
    };
  return {
    ...base,
    foco: id,
    etiqueta: 'Cómo jugar',
    ...(tactil ? AYUDA_TACTIL : AYUDA)[id]({
      teclado,
      auto,
      autoh,
      puntos: rkPts(nivel, rangos),
      mejorables: listaTeclas(porSubir),
      nuevas: listaTeclas(porSubir.filter((k) => !rangos[RKI[k]])),
    }),
    acciones: [{ id: 'ayuda', texto: tactil ? 'Controles' : 'Ver todos los controles (H)' }],
  };
}
