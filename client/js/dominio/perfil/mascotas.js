import {
  HAMBRE,
  HUEVO_REPETIDO,
  MASCOTAS,
  NIVEL_MASCOTA,
  costoDeNivel,
  lugarDeMascota,
  mascotaDe,
} from '../mascotas/catalogo.js';

// Mascotas del jugador: en el perfil, `masc` = {
//   tiene: { mundo: { nv: nivel, com: qué tan llena está, de 0 a 100 } }, huevos: [mundo…] sin abrir,
//   lleva: mundo de la que acompaña al héroe, o '', alimento, gemas: de astucia }.
// Cada función cambia el perfil `p` solo si se puede y devuelve qué pasó.
const MAXIMO = 9999;
const entero = (v, min, max) => Math.max(min, Math.min(max, Math.floor(+v || 0)));

export function normMascotas(v) {
  const g = v && typeof v === 'object' ? v : {},
    guardadas = g.tiene && typeof g.tiene === 'object' ? g.tiene : {},
    tiene = Object.fromEntries(
      MASCOTAS.filter(({ mundo }) => guardadas[mundo] && typeof guardadas[mundo] === 'object').map(({ mundo }) => [
        mundo,
        { nv: entero(guardadas[mundo].nv, 1, NIVEL_MASCOTA), com: entero(guardadas[mundo].com, 0, HAMBRE.llena) },
      ]),
    ),
    huevos = Array.isArray(g.huevos) ? g.huevos : [];
  return {
    tiene,
    huevos: MASCOTAS.map((M) => M.mundo).filter((mundo) => huevos.includes(mundo) && !tiene[mundo]),
    lleva: tiene[g.lleva] ? g.lleva : '',
    alimento: entero(g.alimento, 0, MAXIMO),
    gemas: entero(g.gemas, 0, MAXIMO),
  };
}
// Nace llena, en nivel 1, y si no llevabas ninguna te acompaña desde ya.
export function abrirHuevo(p, mundo) {
  const m = p.masc;
  if (!m.huevos.includes(mundo)) return { ok: false };
  m.huevos = m.huevos.filter((x) => x !== mundo);
  m.tiene[mundo] = { nv: 1, com: HAMBRE.llena };
  const acompana = !m.lleva;
  if (acompana) m.lleva = mundo;
  return { ok: true, acompana };
}
// Llevarla, o dejarla en casa si ya la llevabas.
export function alternarMascota(p, mundo) {
  if (!p.masc.tiene[mundo]) return false;
  p.masc.lleva = p.masc.lleva === mundo ? '' : mundo;
  return true;
}
export function alimentar(p, mundo) {
  const m = p.masc,
    la = m.tiene[mundo];
  if (!la || !m.alimento || la.com >= HAMBRE.llena) return false;
  m.alimento--;
  la.com = Math.min(HAMBRE.llena, la.com + HAMBRE.racion);
  return true;
}
export function comprarAlimento(p) {
  if (p.gold < HAMBRE.precio) return false;
  p.gold -= HAMBRE.precio;
  p.masc.alimento = Math.min(MAXIMO, p.masc.alimento + 1);
  return true;
}
export function subirMascota(p, mundo) {
  const m = p.masc,
    la = m.tiene[mundo],
    costo = la ? costoDeNivel(la.nv) : null;
  if (!costo || m.gemas < costo.gemas || p.gold < costo.oro) return false;
  m.gemas -= costo.gemas;
  p.gold -= costo.oro;
  la.nv++;
  return true;
}
// La que sale a la misión: con hambre se queda en casa. Es lo que viaja al anfitrión: [lugar en MASCOTAS, nivel], o 0.
export function mascotaDeMision(p) {
  const { lleva, tiene } = p.masc;
  return tiene[lleva]?.com > 0 ? [lugarDeMascota(lleva), tiene[lleva].nv] : 0;
}
// Al terminar la misión guarda lo que se juntó y le da hambre a la que fue (en Enfrentamiento no va ninguna).
export function cobrarMascotas(p, { huevo, gemas, alimento }, { fue }) {
  const m = p.masc,
    repetido = !!huevo && (!!m.tiene[huevo.mundo] || m.huevos.includes(huevo.mundo)),
    ganado = alimento + (repetido ? HUEVO_REPETIDO : 0),
    la = fue && mascotaDeMision(p) ? m.tiene[m.lleva] : null;
  if (huevo && !repetido) m.huevos = [...m.huevos, huevo.mundo];
  m.gemas = Math.min(MAXIMO, m.gemas + gemas);
  m.alimento = Math.min(MAXIMO, m.alimento + ganado);
  if (la) la.com = Math.max(0, la.com - HAMBRE.gasta);
  return { huevo, repetido, gemas, alimento: ganado, hambrienta: la && !la.com ? mascotaDe(m.lleva) : null };
}
