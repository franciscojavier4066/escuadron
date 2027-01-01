import { MAXLV } from '../../../dominio/comun/constantes.js';
import { ENER } from '../../../dominio/heroes/energia.js';
import { RKI, RKMAX, abDmg, rkCap, rkPts } from '../../../dominio/heroes/habilidades.js';
import { HECHIZO, LUGARES } from '../../../dominio/hechizos/catalogo.js';
import { CURM } from '../../../dominio/mundos/mapa.js';
import { ITEM } from '../../../dominio/objetos/catalogo.js';
import { PAS } from '../../../dominio/objetos/cofres.js';
import { estadoDe, limitarEfectividad } from '../../../dominio/objetos/efectividad.js';
import { POT } from '../../../dominio/objetos/pociones.js';
import { leerJugador } from '../../../dominio/partida/leer-resumen.js';
import { EVOLUCIONES, RECETAS } from '../../../dominio/partida/evoluciones-catalogo.js';
import { avisoPacto, leerPacto } from '../../../dominio/partida/pacto.js';
import { SVE, SVP } from '../../../dominio/partida/pasivas-catalogo.js';
import { juntoAlHerrero } from '../../../dominio/partida/torre.js';
import { textoObjetivo } from './objetivo.js';

// Prepara la barra de la partida. Recibe datos y devuelve datos: no toca la pantalla.
const TECLAS = Object.keys(RKI);
const DURACION_VIDA = 4, // segundos que dura cada poción, para llenar su botón
  DURACION_FURIA = 12;
const pct = (n, total) => (n / total) * 100;
const tope = (n) => Math.min(100, n);

// Si lo están reviviendo, cuánto llevan; si no, en cuánto vuelve solo.
const caido = ({ revivir, vuelve }) => (vuelve && !revivir ? `Vuelve ${vuelve} s` : `Caído ${Math.min(100, revivir)}%`);
const companero = (st, nombre, yo) => {
  const j = leerJugador(st);
  return {
    nombre: String(nombre).slice(0, 16),
    yo,
    caido: j.caido,
    vida: pct(j.vida, j.vidaMax),
    nota: j.salio ? 'Salió' : j.caido ? caido(j) : 'Nv ' + j.nivel,
  };
};
function habilidad(k, j, rol, espera, recarga) {
  const rango = j.rangos[RKI[k]],
    sinEnergia = (j.energia ?? 1e9) < ENER[rol].c[k],
    dano = abDmg(rol, k, j.ataque + j.poder, j.nivel, rango || 1);
  return {
    k,
    rango,
    rangoMax: RKMAX[k],
    dano: dano ? 'Daño ' + dano : '',
    bloqueada: !rango || sinEnergia,
    sinEnergia,
    sePuedeSubir: rkPts(j.nivel, j.rangos) > 0 && rango < rkCap(j.nivel, k),
    botonSubir: rango ? '▲ Subir' : '▲ Aprender',
    recarga: espera > 0 ? tope(pct(espera, recarga)) : 0,
    texto: !rango ? (k === 'r' && j.nivel < 6 ? 'Nv 6' : '') : espera > 0 ? Math.ceil(espera) : '',
  };
}
function efectos({ veneno, fuego, hielo, curacion, furia, marca, sello, fantasma, debil }, pacto, corto) {
  const s = Math.ceil;
  // En el celular solo cabe lo esencial: qué es y cuánto falta.
  if (corto)
    return [
      veneno.t > 0 && { id: 'veneno', texto: `☠ ×${veneno.cargas} · ${s(veneno.t)} s` },
      fuego.t > 0 && { id: 'fuego', texto: `🔥 ${s(fuego.t)} s` },
      hielo.t > 0 && { id: 'hielo', texto: `❄ ${hielo.congelado ? '¡Congelado! ' : ''}${s(hielo.t)} s` },
      marca > 0 && { id: 'marca', texto: `🩸 ${marca} s` },
      sello > 0 && { id: 'sello', texto: `Sello ${sello} s` },
      fantasma > 0 && { id: 'fantasma', texto: `👻 ${fantasma} s` },
      debil > 0 && { id: 'debil', texto: `Débil ${debil} s` },
      curacion > 0 && { id: 'curacion', texto: `✚ ${s(curacion)} s` },
      furia > 0 && { id: 'furia', texto: `Furia ${s(furia)} s` },
      pacto > 0 && { id: 'pacto', texto: avisoPacto(pacto) },
    ].filter(Boolean);
  return [
    veneno.t > 0 && { id: 'veneno', texto: `☠ Veneno ×${veneno.cargas} −${veneno.dano} %/s · ${s(veneno.t)} s` },
    fuego.t > 0 && { id: 'fuego', texto: `🔥 Fuego −${fuego.dano} %/s · ${s(fuego.t)} s` },
    hielo.t > 0 && {
      id: 'hielo',
      texto: `❄ ${hielo.congelado ? '¡Congelado!' : 'Helado'} −${hielo.dano} %/s · ${s(hielo.t)} s`,
    },
    marca > 0 && { id: 'marca', texto: `🩸 Marca sangrienta: te roban más vida · ${marca} s` },
    sello > 0 && { id: 'sello', texto: `Sello de eclipse ${sello} s` },
    fantasma > 0 && { id: 'fantasma', texto: `👻 Fantasmal ${fantasma} s` },
    debil > 0 && { id: 'debil', texto: `Debilitado: pegas menos · ${debil} s` },
    curacion > 0 && { id: 'curacion', texto: `Poción de vida ${s(curacion)} s` },
    furia > 0 && { id: 'furia', texto: `Furia ${s(furia)} s` },
    pacto > 0 && { id: 'pacto', texto: avisoPacto(pacto) }, // lo ven todos: el peligro es de toda la sala
  ].filter(Boolean);
}
// Una combinación o una evolución ocupa los dos espacios de las pasivas que la formaron.
function pasivas(p) {
  if (!p) return null;
  const evoluciones = p.evoluciones.map((e) => ({ e, ...SVE[e] })),
    supremas = p.supremas.map((r) => ({ ...RECETAS[r], ...EVOLUCIONES[RECETAS[r].u] })),
    unidas = new Set([...evoluciones, ...supremas].flatMap((E) => [E.a, E.b])),
    sueltas = p.niveles.filter(([i]) => !unidas.has(i)).map(([i, nivel]) => ({ i, nivel, ...SVP[i] }));
  return {
    evoluciones,
    supremas,
    sueltas,
    libres: Math.max(0, p.espacios - (evoluciones.length + supremas.length) * 2 - sueltas.length),
  };
}

// Las piezas puestas, con la efectividad que les queda ahora mismo (`lq` trae la guardada en su cuarto dato).
const objetos = ({ lo, lq = [] }, j) =>
  lo
    .map((id, k) => ({ it: ITEM[id], efectividad: limitarEfectividad((lq[k]?.[3] ?? 100) - (j.desgaste[id] | 0)) }))
    .filter((o) => o.it)
    .map((o) => ({ ...o, activo: j.nivel >= o.it.lv, estado: estadoDe(o.efectividad) }));

// yo: { rl, lo, lq }   heroe: { x, y, cds, jcd, hech, hcd }   recarga(k): segundos que tarda esa habilidad   oroGastado: el de la misión que ya usó con el herrero
export function vistaBarra({ G, idx, heroe, yo, recarga, oroGastado = 0, tactil = false }) {
  const j = leerJugador(G.pl[idx]),
    fx = j.efectos,
    destello = CURM.destello * (1 - j.recargaDestello / 100);
  return {
    equipo: G.ps.map((_, i) => companero(G.pl[i], G.nm[i], i === idx)),
    objetivo: textoObjetivo(G, idx, heroe.y, tactil),
    nivel: j.nivel,
    xp: j.nivel >= MAXLV ? 100 : j.xp,
    vida: {
      ancho: pct(j.vida, j.vidaMax),
      escudo: tope(pct(j.escudo, j.vidaMax)),
      texto: `${j.vida} / ${j.vidaMax}${j.escudo ? ' +' + j.escudo : ''}`,
    },
    energia: j.energiaMax
      ? {
          ancho: tope(pct(j.energia, j.energiaMax)),
          texto: `${j.energia} / ${j.energiaMax} · +${j.energiaPorSegundo}/s`,
        }
      : { ancho: 0, texto: 'usa vida' },
    pociones: [fx.curacion / DURACION_VIDA, fx.energia ? 1 : 0, fx.furia / DURACION_FURIA].map((lleno, i) => ({
      cantidad: j.pociones[i],
      apagada: !j.pociones[i] || j.nivel < POT[i].lv,
      lleno: tope(lleno * 100),
    })),
    habilidades: TECLAS.map((k) => habilidad(k, j, yo.rl, heroe.cds[k], recarga(k))),
    herrero: juntoAlHerrero(G.sm, heroe),
    hechizos: heroe.hech.map((id, i) => {
      const falta = id === 'destello' ? heroe.jcd : heroe.hcd[id] || 0;
      return {
        k: LUGARES[i],
        recarga: falta > 0 ? tope(pct(falta, id === 'destello' ? destello : HECHIZO[id].cd)) : 0,
        texto: falta > 0 ? Math.ceil(falta) : '',
      };
    }),
    efectos: efectos(fx, leerPacto(G.pl), tactil),
    pasivas: pasivas(j.pasivas),
    tesoros: j.tesoros
      .map((n, k) => (n && PAS[k] ? { k, veces: n, n: PAS[k][0], d: PAS[k][1], c: PAS[k][2] } : null))
      .filter(Boolean),
    objetos: objetos(yo, j),
    estadisticas: [
      { icono: 'oro', n: 'Oro de la misión', v: Math.max(0, j.oro - oroGastado), c: '#ffd166' },
      { icono: 'cri', n: 'Crítico', v: j.critico + '%', c: '#ff7a59' },
      { icono: 'arm', n: 'Armadura', v: j.armadura, c: '#cbd5e1' },
      { icono: 'res', n: 'Resistencia mágica', v: j.resistencia, c: '#a78bfa' },
    ],
  };
}
