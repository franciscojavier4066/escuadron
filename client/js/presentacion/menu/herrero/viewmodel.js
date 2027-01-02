import { ITEM, ITEMS } from '../../../dominio/objetos/catalogo.js';
import { kindTxt } from '../../../dominio/objetos/equipo.js';
import { MATS, smCost } from '../../../dominio/objetos/mejora.js';
import { GEMS, codigoPiedra, piedra } from '../../../dominio/objetos/piedras.js';
import { estadoDe } from '../../../dominio/objetos/efectividad.js';
import { costoReparar, efectividadDe } from '../../../dominio/perfil/efectividad.js';
import { compraAlHerrero } from '../../../dominio/perfil/compra-herrero.js';
import {
  SIN_MISION,
  alcanza,
  compararNiveles,
  disponibles,
  faltaParaMejorar,
  fueraDeLaMochila,
  mejorar,
  mejorarPiedra,
  piedraDeRef,
  piedrasPorMejorar,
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

// Lo mismo para una piedra, que solo da una cosa.
function cambiosPiedra(k, de, a) {
  const [antes, despues] = [de, a].map((nivel) => piedra(codigoPiedra(k, nivel))),
    puntos = +((despues.da - antes.da) * 100).toFixed(1);
  return [
    {
      n: antes.que,
      antes: antes.valor,
      despues: despues.valor,
      diferencia: `${puntos > 0 ? '+' : ''}${puntos} %`,
      cambia: !!puntos,
    },
  ];
}
const cambiosDe = (p, { gema, ref }, de, a) => (gema ? cambiosPiedra(gema, de, a) : cambios(p, ref, de, a));

// La casilla del herrero pasa por tres fases: 'elegir', 'forjando' (ya se cobró y se sabe el resultado, pero no se dice)
// y 'resultado'. Así, cerrar la ventana a media forja no cambia la suerte ni pierde nada.
// `comprando`: aceptó comprarle al herrero lo que falta para la mejora de la casilla. Se cobra al mejorar.
// `leerMision` da { mid, oro, materiales, desgaste } de la partida actual, o null fuera de ella
// o cuando lo ganado ya pasó al perfil.
export function crearHerreroVM({ leer, guardar, leerMision }) {
  let gasto = sinGastar(),
    mensaje = '',
    elegido = null,
    comprando = false,
    fase = 'elegir',
    resultado = null;
  function conseguido() {
    const m = leerMision();
    if (!m) return SIN_MISION;
    if (gasto.mid !== m.mid) gasto = sinGastar(m.mid);
    return { oro: m.oro, materiales: m.materiales };
  }
  const perdido = () => leerMision()?.desgaste ?? {};
  // Lo que pide y la suerte de la próxima mejora; null si ya está al máximo. Es igual para objetos y piedras.
  // `compra` es lo que el herrero vende para ella, o null si no falta ningún material.
  function siguienteDe(nivel, hay, conCompra = false) {
    const normal = smCost(nivel + 1),
      compra = normal && compraAlHerrero(normal, hay),
      costo = conCompra && compra ? compra.costo : normal;
    return (
      costo && {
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
        comprado: costo !== normal,
        compra: compra && {
          oro: compra.oro,
          total: compra.costo.g,
          falta: Math.max(0, compra.costo.g - hay.oro),
          antes: Math.round(normal.p * 100),
          exito: Math.round(compra.costo.p * 100),
          materiales: compra.materiales.map(([i, cuantos, oro]) => ({ i, n: MATS[i].n, cuantos, oro })),
        },
      }
    );
  }
  // `ref` nombra lo que se pone en la casilla: el id de un objeto o la referencia de una piedra.
  function objeto(p, it, hay) {
    const nivel = (p.up || {})[it.id] | 0,
      gastado = perdido(),
      efectividad = efectividadDe(p, it.id, gastado),
      precio = costoReparar(p, it.id, gastado),
      ficha = fichaObjeto(p, it, gastado),
      equipado = p.lo.includes(it.id);
    return {
      ref: it.id,
      it,
      n: it.n,
      c: ficha.calidad?.c ?? it.col,
      detalle: `Nv ${it.lv} · ${kindTxt(it.id)}${equipado ? ' · equipado' : ''}`,
      ficha,
      nivel,
      efectividad,
      estado: estadoDe(efectividad),
      reparar: precio ? { costo: precio, falta: Math.max(0, precio - hay.oro) } : null,
      siguiente: siguienteDe(nivel, hay),
    };
  }
  const piedraVista = ({ ref, piedra: g, en, tengo }, hay) => ({
    ref,
    gema: g.k,
    n: GEMS[g.k].n,
    c: g.c,
    detalle: en ? `Puesta en ${ITEM[en].n}` : `Guardada${tengo > 1 ? ` · tienes ${tengo} iguales y mejoras una` : ''}`,
    en: en ? ITEM[en] : null,
    tengo,
    nivel: g.nivel,
    reparar: null,
    siguiente: siguienteDe(g.nivel, hay),
  });
  const existe = (p, ref) => !!p.items[ref] || !!piedraDeRef(p, ref);
  return {
    estado() {
      const p = leer(),
        tomado = conseguido(),
        hay = disponibles(p, gasto, tomado),
        objetos = ITEMS.filter((it) => p.items[it.id])
          .sort((a, b) => p.lo.includes(b.id) - p.lo.includes(a.id) || b.lv - a.lv)
          .map((it) => objeto(p, it, hay)),
        piedras = piedrasPorMejorar(p).map((x) => piedraVista(x, hay)),
        enCasilla = [...objetos, ...piedras].find((o) => o.ref === elegido) ?? null,
        puesto = enCasilla && { ...enCasilla, siguiente: siguienteDe(enCasilla.nivel, hay, comprando) };
      return {
        fase,
        mensaje,
        resultado: fase === 'resultado' ? resultado : null,
        elegido: puesto && {
          ...puesto,
          cambios: cambiosDe(p, puesto, puesto.nivel, puesto.siguiente?.nivel ?? puesto.nivel),
          siFalla: puesto.siguiente?.exito < 100 ? Math.max(0, puesto.nivel - 1) : null,
        },
        oro: { total: hay.oro, guardado: p.gold, deLaMision: quedaOroDeLaMision(gasto, tomado) },
        materiales: MATS.map((m, i) => ({ n: m.n, hay: hay.materiales[i] })),
        porConseguir: porConseguir(puesto ? [puesto] : [...objetos, ...piedras], fueraDeLaMochila(p, gasto)),
        objetos,
        piedras,
      };
    },
    // Vuelve a empezar con la casilla vacía. Si se cerró a media forja, dice cómo quedó.
    abrir() {
      if (fase !== 'forjando') mensaje = '';
      fase = 'elegir';
      elegido = resultado = null;
      comprando = false;
    },
    poner(id) {
      if (fase === 'forjando' || !existe(leer(), id)) return false;
      elegido = id;
      comprando = false;
      fase = 'elegir';
      mensaje = '';
      return true;
    },
    quitar() {
      if (fase === 'forjando' || !elegido) return false;
      elegido = null;
      comprando = false;
      fase = 'elegir';
      mensaje = '';
      return true;
    },
    // Acepta (o deja) comprarle al herrero lo que falta. Todavía no cobra nada.
    comprar(si = true) {
      if (fase === 'forjando' || !elegido) return false;
      comprando = si;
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
    mejorar(ref) {
      if (fase === 'forjando') return null;
      const p = leer(),
        g = piedraDeRef(p, ref),
        antes = g ? g.nivel : (p.up || {})[ref] | 0,
        tomado = conseguido(),
        compra = comprando && ref === elegido,
        r = (g ? mejorarPiedra : mejorar)(p, ref, gasto, tomado, compra);
      if (!r) return null;
      comprando = false;
      if (g) elegido = r.ref; // una piedra guardada cambia de referencia con su nivel
      guardar();
      const cosa = g ? { gema: g.k, n: GEMS[g.k].n } : { it: ITEM[ref], n: ITEM[ref].n };
      fase = 'forjando';
      resultado = {
        ...cosa,
        exito: r.exito,
        antes,
        nivel: r.nivel,
        cambios: cambiosDe(p, { ...cosa, ref }, antes, r.nivel).filter((c) => c.cambia),
      };
      mensaje = r.exito ? `✔ ¡Éxito! ${cosa.n} ahora es +${r.nivel}.` : `✖ Falló. ${cosa.n} bajó a +${r.nivel}.`;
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
