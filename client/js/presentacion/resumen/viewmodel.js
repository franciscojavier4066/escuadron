import { textosPremio } from '../../dominio/encargos/catalogo.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { MATERIALES } from '../../dominio/mundos/materiales.js';
import { QC, QN } from '../../dominio/objetos/calidad.js';
import { ITEM } from '../../dominio/objetos/catalogo.js';
import { GEMS, GK } from '../../dominio/objetos/piedras.js';
import { PARTE_REPETIDO } from '../../dominio/objetos/precios.js';
import { WORLDS } from '../../dominio/mundos/mundos.js';
import { botinDe, nombreMapa } from '../../dominio/perfil/recompensas.js';

const num = (n) => Math.round(+n || 0).toLocaleString('es-MX');
// [físico, mágico, verdadero, recibido, curación, escudos, caídas]
const cuentas = (st) => (Array.isArray(st[33]) ? st[33] : [0, 0, 0, 0, 0, 0, 0]);
const danoTotal = (st) => {
  const [fisico, magico, verdadero] = cuentas(st);
  return fisico + magico + verdadero;
};

function textoEnfrentamiento(g, st, victoria) {
  const final = !victoria ? 'Te eliminaron.' : g.ps.length < 2 ? '¡Aguantaste los 3 minutos!' : '¡Fuiste el último héroe en pie!';
  return `${final} Eliminaste a ${+(st && st[37]) || 0} héroes.`;
}
function hastaDonde(g, zonas) {
  if (!g.vg) return `llegaron a la zona ${g.zr || 1} de ${zonas}.`;
  const total = WORLDS[g.wd | 0].maps[g.mp | 0].vigilia.oleadas.length,
    cayo = !g.win && g.vg[5][0] <= 0;
  return `${cayo ? 'cayó el campamento. Llegaron' : 'llegaron'} a la oleada ${Math.max(1, g.vg[0])} de ${total}.`;
}
function textoMision(g, cobro, zonas) {
  const { oro, oroGanado, oroGastado, abierto, logros, gastadas } = cobro || {};
  return [
    hastaDonde(g, zonas),
    g.win ? ' ¡Mapa completado!' : '',
    abierto ? ` Se abrió: ${abierto}.` : '',
    logros?.length ? ` 🏆 Logros nuevos: ${logros.map((a) => `${a.t} (+${a.g} oro)`).join(', ')}.` : '',
    oroGanado < oro
      ? ` Como no ganaron, te quedas con el 70 % del oro (${oroGanado} de ${oro}; ${oro - oroGanado} perdidos). Tus objetos, escamas, pieles y piedras se guardan completos.`
      : ' Te quedas con todo el oro y tus objetos ya están guardados.',
    oroGastado ? ` ⚒ Con el herrero usaste ${num(oroGastado)} de oro de esta misión (ya descontado).` : '',
    gastadas?.length ? ` 🔧 Repara en Equipo: ${gastadas.map((x) => `${ITEM[x.id].n} (${x.efectividad} %)`).join(', ')}.` : '',
    ` Los objetos repetidos se cambian por el ${Math.round(PARTE_REPETIDO * 100)} % de su precio en oro (si el nuevo es de mejor calidad, reemplaza al tuyo).`,
  ].join('');
}
const textoReliquia = ({ reliquia, nueva, oro }) =>
  ` ✦ ${nueva ? 'Reliquia nueva en tu colección' : 'Reliquia encontrada'}: ${reliquia.n} (+${oro} oro, ya contado).`;
const textoNivel = ({ subio, nivel, libres }) =>
  subio
    ? ` ⭐ ¡Subiste al nivel ${nivel} de jugador!${libres ? ` Tienes ${libres} ${libres === 1 ? 'punto' : 'puntos'} por repartir en el menú.` : ''}`
    : '';
const paraMascotas = ({ huevo, repetido, gemas, alimento } = {}) => [
  huevo && !repetido ? { texto: `🥚 Huevo de ${huevo.n}` } : null,
  gemas ? { texto: `💚 ${gemas} ${gemas === 1 ? 'gema' : 'gemas'} de astucia` } : null,
  alimento ? { texto: `🍖 ${alimento} de alimento` } : null,
];
const textoMascotas = ({ huevo, repetido, hambrienta }) =>
  [
    huevo && !repetido ? ` 🥚 ¡Te salió un huevo de ${huevo.n}! Ábrelo en Héroe.` : '',
    repetido ? ` 🥚 Ya tenías el huevo de ${huevo.n}: se cambió por alimento.` : '',
    hambrienta ? ` 🍖 Tu ${hambrienta.n} tiene hambre: aliméntala en Héroe o no irá a la próxima misión.` : '',
  ].join('');
// El encargo va en su propia sección: qué se ganó y, de lo que sale al azar, qué tocó.
function vistaEncargo({ E, cumplido, fallo, suerte: { piedras = [], huevo, objeto, gemas } }) {
  if (!cumplido)
    return {
      cumplido,
      texto: `«${E.n}» quedó sin cumplir${fallo ? `: ${fallo}` : ''}. Sigue aceptado para la próxima.`,
      premios: [],
    };
  const toco = [
    ...piedras.map((k) => GEMS[k].n),
    huevo && `Huevo de ${huevo.n}: ábrelo en Héroe`,
    objeto && `${objeto.it.n} · ${QN[objeto.q]}`,
    gemas && `${gemas} gemas de astucia en vez del huevo`,
  ].filter(Boolean);
  return {
    cumplido,
    texto: `¡Cumpliste «${E.n}»!${toco.length ? ` Te tocó: ${toco.join(', ')}.` : ''}`,
    premios: textosPremio(E.premio),
  };
}
function tarjetas(st, cobro) {
  const [fisico, magico, verdadero, recibido, curacion, escudos, caidas] = cuentas(st),
    perdioOro = cobro && cobro.oroGanado < cobro.oro;
  return [
    { n: 'Oro ganado', v: num(cobro ? cobro.oroGanado : st[8]), de: perdioOro ? num(cobro.oro) : '', c: '#ffd166' },
    ...(cobro ? [{ n: 'Experiencia de jugador', v: `+${num(cobro.jugador.exp)}`, c: '#ffb066' }] : []),
    { n: 'Monstruos', v: num(st[13]), c: '#ff5a5f' },
    { n: 'Nivel del héroe', v: num(st[2]), c: '#7c5cff' },
    { n: 'Daño total', v: num(danoTotal(st)), c: '#e8ecff' },
    { n: 'Daño físico', v: num(fisico), c: '#ff9f43' },
    { n: 'Daño mágico', v: num(magico), c: '#60a5fa' },
    { n: 'Daño verdadero', v: num(verdadero), c: '#e2e8f0' },
    { n: 'Daño recibido', v: num(recibido), c: '#f43f5e' },
    { n: 'Curación', v: num(curacion), c: '#4ade80' },
    { n: 'Escudos', v: num(escudos), c: '#38bdf8' },
    { n: 'Caídas', v: num(caidas), c: '#94a3b8' },
  ];
}
function equipo(g) {
  if (g.ps.length < 2) return [];
  const mayor = Math.max(1, ...g.pl.map(danoTotal));
  return g.pl.map((st, i) => ({
    nombre: String(g.nm[i]).slice(0, 16),
    nota: `${ROLES[g.rl[i]]?.n || ''} · Nv ${+st[2]} · ${+st[13]} monstruos · ${num(danoTotal(st))} daño · ${num(cuentas(st)[4])} curación · ${num(cuentas(st)[5])} escudos`,
    ancho: Math.round((danoTotal(st) / mayor) * 100),
  }));
}

// Pantalla final. `yo` es mi lugar en la partida (-1 si no estaba) y `cobro` lo que pasó a mi perfil.
export function vistaResumen({ g, yo, resultado, cobro, pvp, zonas, enSala }) {
  const victoria = resultado === 'Victoria',
    st = g.pl[Math.max(0, yo)] || [],
    // El nombre del mapa solo se muestra a quien jugó la misión.
    mapa = cobro ? nombreMapa(g) : '',
    piedras = Array.isArray(st[29]) ? st[29] : [];
  return {
    titulo: victoria ? '¡Victoria!' : resultado,
    ganada: victoria || !!g.cat,
    salir: enSala ? 'Volver a la sala' : 'Aceptar',
    texto:
      (mapa ? mapa + ': ' : '') +
      (pvp || g.pvt > 0 ? textoEnfrentamiento(g, g.pl[yo], victoria) : textoMision(g, cobro, zonas)) +
      (cobro?.reliquia ? textoReliquia(cobro.reliquia) : '') +
      (cobro ? textoNivel(cobro.jugador) : '') +
      (cobro?.mascotas ? textoMascotas(cobro.mascotas) : ''),
    encargo: cobro?.encargo ? vistaEncargo(cobro.encargo) : null,
    tarjetas: tarjetas(st, cobro),
    objetos: botinDe(st).map(({ it, q }) => ({ it, calidad: q ? { n: QN[q], c: QC[q] } : null })),
    materiales: [
      +st[28] ? { texto: `🐉 ${+st[28]} escamas` } : null,
      +st[32] ? { texto: `❄ ${+st[32]} pieles de hielo` } : null,
      ...MATERIALES.map((M, i) => {
        const n = +(st[39] || [])[i] || 0;
        return n ? { texto: `❄ ${n} ${n === 1 ? M.n : M.varios}` } : null;
      }),
      ...paraMascotas(cobro?.mascotas),
      ...GK.map((k, i) => (+piedras[i] ? { piedra: k, texto: ` ${+piedras[i]} ${GEMS[k].n}` } : null)),
    ].filter(Boolean),
    equipo: equipo(g),
  };
}
