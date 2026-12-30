import { ITEM, ITEMS } from '../../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../../dominio/objetos/equipo.js';
import { MATS, smCost } from '../../../dominio/objetos/mejora.js';
import { estadoDe } from '../../../dominio/objetos/efectividad.js';
import { costoReparar, efectividadDe } from '../../../dominio/perfil/efectividad.js';
import {
  SIN_MISION,
  alcanza,
  compararNiveles,
  disponibles,
  faltaParaMejorar,
  fueraDeLaMochila,
  mejorar,
  quedaOroDeLaMision,
  repararConHerrero,
  sinGastar,
} from '../../../dominio/perfil/herrero.js';
import { ESTADISTICAS, textoEstadistica } from '../equipo/estadisticas.js';
import { fichaObjeto } from '../inventario/ficha.js';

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

// Las estadísticas de un nivel a otro, ya escritas. `cambia` es falso en lo que el herrero no mejora.
const cambios = (p, id, de, a) =>
  compararNiveles(p, id, de, a).map(([k, antes, despues]) => ({
    n: ESTADISTICAS[k]?.[0] ?? k,
    antes: textoEstadistica(k, antes),
    despues: textoEstadistica(k, despues),
    diferencia: textoEstadistica(k, despues - antes),
    cambia: Math.abs(despues - antes) > 1e-9,
  }));

// La casilla del herrero pasa por tres fases: 'elegir', 'forjando' (ya se cobró y se sabe el resultado, pero no se dice)
// y 'resultado'. Así, cerrar la ventana a media forja no cambia la suerte ni pierde nada.
// `leerMision` da { mid, oro, materiales, desgaste } de la partida actual, o null fuera de ella
// o cuando lo ganado ya pasó al perfil.
export function crearHerreroVM({ leer, guardar, leerMision }) {
  let gasto = sinGastar(),
    mensaje = '',
    elegido = null,
    fase = 'elegir',
    resultado = null;
  function conseguido() {
    const m = leerMision();
    if (!m) return SIN_MISION;
    if (gasto.mid !== m.mid) gasto = sinGastar(m.mid);
    return { oro: m.oro, materiales: m.materiales };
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
      ficha: fichaObjeto(p, it, gastado),
      nivel,
      tipo: kindTxt(it.id),
      equipado: p.lo.includes(it.id),
      efectividad,
      estado: estadoDe(efectividad),
      reparar: precio ? { costo: precio, falta: Math.max(0, precio - hay.oro) } : null,
      siguiente: costo && {
        nivel: nivel + 1,
        exito: Math.round(costo.p * 100),
        oro: { pide: costo.g, alcanza: hay.oro >= costo.g },
        materiales: costo.m.map(([i, n]) => ({
          i,
          n: MATS[i].n,
          pide: n,
          hay: hay.materiales[i],
          alcanza: hay.materiales[i] >= n,
        })),
        falta: textoFalta(faltaParaMejorar(costo, hay)),
        sePuede: alcanza(costo, hay),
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
          .map((it) => objeto(p, it, hay)),
        puesto = objetos.find((o) => o.it.id === elegido) ?? null;
      return {
        fase,
        mensaje,
        resultado: fase === 'resultado' ? resultado : null,
        elegido: puesto && {
          ...puesto,
          cambios: cambios(p, elegido, puesto.nivel, puesto.siguiente?.nivel ?? puesto.nivel),
          siFalla: puesto.siguiente?.exito < 100 ? Math.max(0, puesto.nivel - 1) : null,
        },
        oro: { total: hay.oro, guardado: p.gold, deLaMision: quedaOroDeLaMision(gasto, tomado) },
        materiales: MATS.map((m, i) => ({ n: m.n, hay: hay.materiales[i] })),
        porConseguir: porConseguir(puesto ? [puesto] : objetos, fueraDeLaMochila(p, gasto)),
        objetos,
      };
    },
    // Vuelve a empezar con la casilla vacía. Si se cerró a media forja, dice cómo quedó.
    abrir() {
      if (fase !== 'forjando') mensaje = '';
      fase = 'elegir';
      elegido = resultado = null;
    },
    poner(id) {
      if (fase === 'forjando' || !leer().items[id]) return false;
      elegido = id;
      fase = 'elegir';
      mensaje = '';
      return true;
    },
    quitar() {
      if (fase === 'forjando' || !elegido) return false;
      elegido = null;
      fase = 'elegir';
      mensaje = '';
      return true;
    },
    reparar(id) {
      if (fase === 'forjando') return false;
      const tomado = conseguido(), // antes de leer `gasto`: en otra misión empieza de cero
        r = repararConHerrero(leer(), id, perdido(), gasto, tomado);
      if (!r.ok) return false;
      guardar();
      mensaje = `🔧 ${ITEM[id].n} vuelve al 100 % por ${r.costo} de oro.`;
      return true;
    },
    // Cobra y decide en el momento; la vista llama a `revelar` cuando termina la animación.
    mejorar(id) {
      if (fase === 'forjando') return null;
      const p = leer(),
        antes = (p.up || {})[id] | 0,
        tomado = conseguido(),
        r = mejorar(p, id, gasto, tomado);
      if (!r) return null;
      guardar();
      fase = 'forjando';
      resultado = {
        exito: r.exito,
        it: ITEM[id],
        antes,
        nivel: r.nivel,
        cambios: cambios(p, id, antes, r.nivel).filter((c) => c.cambia),
      };
      mensaje = r.exito ? `✔ ¡Éxito! ${ITEM[id].n} ahora es +${r.nivel}.` : `✖ Falló. ${ITEM[id].n} bajó a +${r.nivel}.`;
      return r;
    },
    revelar() {
      if (fase === 'forjando') fase = 'resultado';
    },
    seguir() {
      if (fase !== 'resultado') return;
      fase = 'elegir';
      mensaje = '';
    },
    // Lo que ya se usó de los materiales conseguidos en esa misión: no se entrega otra vez al terminar.
    gastado: (mid) => (gasto.mid === mid ? gasto.ru : [0, 0, 0, 0]),
    // Lo mismo con el oro. La tienda y la barra de la partida también lo descuentan.
    oroGastado: (mid) => (gasto.mid === mid ? gasto.oro : 0),
  };
}
