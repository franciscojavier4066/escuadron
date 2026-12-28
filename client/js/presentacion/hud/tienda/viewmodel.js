import { DIF } from '../../../dominio/mundos/dificultad.js';
import { calidadDe } from '../../../dominio/objetos/calidad.js';
import { ITEM, ITEMS } from '../../../dominio/objetos/catalogo.js';
import { KIND, KINDN } from '../../../dominio/objetos/equipo.js';
import { segunCalidad } from '../../../dominio/objetos/segun-calidad.js';
import { POT } from '../../../dominio/objetos/pociones.js';
import { porSegmento } from '../../../dominio/objetos/segmentos.js';
import { alternarPieza } from '../../../dominio/perfil/arsenal.js';

const MAX_POCIONES = 3;

// Tienda de la partida. `leerMision` da { oro, nivel, pociones, dificultad }; `pedirPocion` se la pide al anfitrión.
export function crearTiendaPartidaVM({ leer, guardar, leerMision, pedirPocion, tactil = () => false }) {
  const espacios = () => Math.min(leer().slots, DIF[leerMision().dificultad].sl);
  return {
    estado() {
      const p = leer(),
        m = leerMision();
      return {
        oro: m.oro,
        pociones: POT.map((t, i) => ({
          n: t.n,
          nota: `${t.d} · tienes ${m.pociones[i]}${tactil() ? '' : ` · tecla ${i + 1}`}`,
          boton: m.nivel < t.lv ? 'Nivel ' + t.lv : t.p + ' oro',
          sePuede: m.nivel >= t.lv && m.oro >= t.p && m.pociones[i] < MAX_POCIONES,
        })),
        usados: p.lo.length,
        espacios: espacios(),
        grupos: porSegmento(
          ITEMS.filter((it) => p.items[it.id])
            .sort((a, b) => a.lv - b.lv)
            .map((it) => ({ it: segunCalidad(it, calidadDe(p, it.id).q), equipado: p.lo.includes(it.id) })),
          (o) => o.it.id,
        ),
      };
    },
    comprarPocion: pedirPocion,
    // Devuelve el aviso a mostrar, si hay.
    alternar(id) {
      const n = espacios(),
        r = alternarPieza(leer(), id, n);
      if (!r.ok) return `Espacios llenos (${n}): quita uno primero`;
      guardar();
      return r.cambio ? `Cambiaste ${ITEM[r.cambio].n} por ${ITEM[id].n} (solo un objeto de tipo ${KINDN[KIND[id]]})` : '';
    },
  };
}
