import { ITEM, ITEMS } from '../../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../../dominio/objetos/equipo.js';
import { MATS, smCost } from '../../../dominio/objetos/mejora.js';
import { estadoDe } from '../../../dominio/objetos/efectividad.js';
import { costoReparar, efectividadDe, reparar } from '../../../dominio/perfil/efectividad.js';
import { alcanza, disponibles, faltaParaMejorar, fueraDeLaMochila, mejorar, sinGastar } from '../../../dominio/perfil/herrero.js';

const unir = (partes) => partes.join(', ').replace(/, ([^,]*)$/, ' y $1');
function textoFalta({ oro, materiales }) {
  const partes = materiales.filter(([, n]) => n).map(([i, n]) => `${MATS[i].n} ×${n}`);
  if (oro) partes.push(`${oro} de oro`);
  return partes.length ? 'Te falta: ' + unir(partes) : '';
}
// Los materiales que piden las próximas mejoras y no alcanzan, con dónde conseguirlos.
function porConseguir(objetos, fuera) {
  const faltan = new Set(objetos.flatMap((o) => o.siguiente?.materiales.filter((m) => !m.alcanza).map((m) => m.i) ?? []));
  return [...faltan].sort().map((i) => ({ i, n: MATS[i].n, donde: MATS[i].w, guardados: fuera[i] }));
}

// `leerMision` da { mid, materiales, desgaste } de la partida actual, o null fuera de ella.
export function crearHerreroVM({ leer, guardar, leerMision }) {
  let gasto = sinGastar(),
    mensaje = '';
  function conseguido() {
    const m = leerMision();
    if (!m) return [0, 0, 0, 0];
    if (gasto.mid !== m.mid) gasto = sinGastar(m.mid);
    return m.materiales;
  }
  const perdido = () => leerMision()?.desgaste ?? {};
  function objeto(p, it, hay) {
    const nivel = (p.up || {})[it.id] | 0,
      costo = smCost(nivel + 1),
      gastado = perdido(),
      efectividad = efectividadDe(p, it.id, gastado),
      precio = costoReparar(p, it.id, gastado);
    return {
      it,
      nivel,
      tipo: kindTxt(it.id),
      equipado: p.lo.includes(it.id),
      efectividad,
      estado: estadoDe(efectividad),
      reparar: precio ? { costo: precio, falta: Math.max(0, precio - p.gold) } : null,
      siguiente: costo && {
        nivel: nivel + 1,
        exito: Math.round(costo.p * 100),
        oro: { pide: costo.g, alcanza: p.gold >= costo.g },
        materiales: costo.m.map(([i, n]) => ({ i, n: MATS[i].n, pide: n, hay: hay[i], alcanza: hay[i] >= n })),
        falta: textoFalta(faltaParaMejorar(p, costo, hay)),
        sePuede: alcanza(p, costo, hay),
      },
    };
  }
  return {
    estado() {
      const p = leer(),
        tomado = conseguido(),
        hay = disponibles(p, gasto, tomado),
        objetos = ITEMS.filter((it) => p.items[it.id])
          .sort((a, b) => p.lo.includes(b.id) - p.lo.includes(a.id) || b.lv - a.lv)
          .map((it) => objeto(p, it, hay));
      return {
        mensaje,
        oro: p.gold,
        materiales: MATS.map((m, i) => ({ n: m.n, hay: hay[i] })),
        porConseguir: porConseguir(objetos, fueraDeLaMochila(p, gasto)),
        objetos,
      };
    },
    abrir: () => (mensaje = ''),
    reparar(id) {
      const r = reparar(leer(), id, perdido());
      if (!r.ok) return false;
      guardar();
      mensaje = `🔧 ${ITEM[id].n} vuelve al 100 % por ${r.costo} de oro.`;
      return true;
    },
    mejorar(id) {
      const tomado = conseguido(),
        r = mejorar(leer(), id, gasto, tomado);
      if (!r) return null;
      guardar();
      mensaje = r.exito ? `✔ ¡Éxito! ${ITEM[id].n} ahora es +${r.nivel}.` : `✖ Falló. ${ITEM[id].n} bajó a +${r.nivel}.`;
      return r;
    },
    // Lo que ya se usó de los materiales conseguidos en esa misión: no se entrega otra vez al terminar.
    gastado: (mid) => (gasto.mid === mid ? gasto.ru : [0, 0, 0, 0]),
  };
}
