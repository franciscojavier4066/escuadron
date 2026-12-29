import { RKI } from '../../dominio/heroes/habilidades.js';

// Al subir una habilidad, el anfitrión tarda un momento en confirmarlo. Mientras llega, se cuenta como subida:
// así la siguiente pulsación ya la lanza, en vez de intentar gastar otra vez el mismo punto.
const ESPERA = 1000; // ms; pasado ese tiempo manda lo que diga el anfitrión

// pendientes: { q: { rango, t } }   Devuelve los rangos [q, w, e, r] contando lo pendiente.
export function conPendientes(rangos, pendientes, ahora) {
  const r = [...rangos];
  for (const [k, p] of Object.entries(pendientes)) if (ahora - p.t < ESPERA) r[RKI[k]] = Math.max(r[RKI[k]], p.rango);
  return r;
}
