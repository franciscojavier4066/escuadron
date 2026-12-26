import { FUERZA, IMAN_ORO, NIVEL_MAXIMO, PASIVAS_LLEVAR, ROMANO, SVP } from '../../../dominio/partida/pasivas-catalogo.js';
import { alternarPasiva, costoPasiva, mejorarPasiva } from '../../../dominio/perfil/pasivas.js';

// El Imán no pega: lo que crece es el oro.
const poder = (id, nivel) =>
  id === 'iman' ? `Oro +${Math.round(IMAN_ORO * nivel * 100)} %` : `Fuerza ${Math.round(FUERZA[nivel] * 100)} %`;
const textoPoder = (id, nivel, maximo) =>
  !nivel
    ? `${poder(id, 1)} en nivel I`
    : maximo
      ? poder(id, nivel)
      : `${poder(id, nivel)} → ${poder(id, nivel + 1).replace(/^\D+/, '')}`;

// Comprar pasivas con oro, subirlas de nivel y elegir con cuáles se empieza la misión.
export function crearPasivasVM({ leer, guardar }) {
  const nombre = (id) => SVP.find((s) => s.id === id)?.n;
  const ficha = (p, s, i) => {
    const nivel = p.pas[s.id] || 0,
      costo = costoPasiva(p, s.id),
      seLleva = p.pasl.includes(s.id);
    return {
      i,
      id: s.id,
      n: s.n,
      d: s.d,
      c: s.c,
      nivel,
      romano: ROMANO[nivel],
      niveles: Array.from({ length: NIVEL_MAXIMO }, (_, k) => k < nivel),
      poder: textoPoder(s.id, nivel, costo == null),
      boton: costo == null ? 'Nivel máximo' : `${nivel ? 'Subir a ' + ROMANO[nivel + 1] : 'Comprar'} · ${costo} oro`,
      sePuede: costo != null && p.gold >= costo,
      falta: costo != null && p.gold < costo ? `Te faltan ${costo - p.gold} de oro` : '',
      comprada: nivel > 0,
      seLleva,
      puedeLlevar: seLleva || p.pasl.length < PASIVAS_LLEVAR,
    };
  };
  return {
    estado() {
      const p = leer(),
        fichas = SVP.map((s, i) => ficha(p, s, i));
      return {
        oro: p.gold,
        espacios: PASIVAS_LLEVAR,
        llevas: p.pasl.map((id) => fichas.find((f) => f.id === id)),
        fichas,
      };
    },
    mejorar(id) {
      const r = mejorarPasiva(leer(), id);
      if (!r.ok) return '';
      guardar();
      if (r.nivel > 1) return `${nombre(id)} subió a nivel ${ROMANO[r.nivel]}.`;
      return `Compraste ${nombre(id)}.${r.seLleva ? ' Ya la llevas a la misión.' : ''}`;
    },
    alternar(id) {
      const p = leer();
      if (!alternarPasiva(p, id)) return p.pas[id] ? `Solo puedes llevar ${PASIVAS_LLEVAR}. Quita una primero.` : '';
      guardar();
      return p.pasl.includes(id) ? `Empezarás la misión con ${nombre(id)}.` : `Ya no llevas ${nombre(id)}.`;
    },
  };
}
