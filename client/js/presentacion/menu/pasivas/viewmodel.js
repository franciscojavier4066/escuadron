import { FUERZA, IMAN_ORO, NIVEL_MAXIMO, ROMANO, SVP } from '../../../dominio/partida/pasivas-catalogo.js';
import { textoPacto } from '../../../dominio/partida/pacto.js';
import { valorEnNivel } from '../../../dominio/partida/refuerzos/catalogo.js';
import { RASTREADOR } from '../../../dominio/partida/refuerzos/rastreador.js';
import {
  alternarPasiva,
  comprarEspacioPasiva,
  costoEspacioPasiva,
  costoPasiva,
  mejorarPasiva,
} from '../../../dominio/perfil/pasivas.js';

const textoDelPacto = (nivel, maximo) =>
  !nivel ? `${textoPacto(1)}, en nivel I` : maximo ? textoPacto(nivel) : `${textoPacto(nivel)} → ${textoPacto(nivel + 1)}`;
// El Imán, Retorno Veloz y la Flecha Rastreadora no pegan: crece el oro, lo que se acorta la espera y lo que dura la flecha.
const poder = (id, nivel) => {
  if (id === 'iman') return `Oro +${Math.round(IMAN_ORO * nivel * 100)} %`;
  if (id === 'retorno') return `Tiempo −${Math.round(valorEnNivel(id, 'tiempo', nivel) * 100)} %`;
  if (id === 'rastreador') return `Flecha ${RASTREADOR.dura[nivel]} s`;
  return `Fuerza ${Math.round(FUERZA[nivel] * 100)} %`;
};
const textoPoder = (id, nivel, maximo) =>
  id === 'pacto'
    ? textoDelPacto(nivel, maximo)
    : !nivel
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
      riesgo: !!s.riesgo,
      nivel,
      romano: ROMANO[nivel],
      niveles: Array.from({ length: NIVEL_MAXIMO }, (_, k) => k < nivel),
      poder: textoPoder(s.id, nivel, costo == null),
      boton: costo == null ? 'Nivel máximo' : `${nivel ? 'Subir a ' + ROMANO[nivel + 1] : 'Comprar'} · ${costo} oro`,
      sePuede: costo != null && p.gold >= costo,
      falta: costo != null && p.gold < costo ? `Te faltan ${costo - p.gold} de oro` : '',
      comprada: nivel > 0,
      seLleva,
      puedeLlevar: seLleva || p.pasl.length < p.pase,
    };
  };
  return {
    estado() {
      const p = leer(),
        costo = costoEspacioPasiva(p),
        fichas = SVP.map((s, i) => ficha(p, s, i));
      return {
        oro: p.gold,
        espacios: p.pase,
        siguiente: costo == null ? null : { numero: p.pase + 1, costo, falta: Math.max(0, costo - p.gold) },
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
    comprarEspacio() {
      const p = leer();
      if (!comprarEspacioPasiva(p)) return '';
      guardar();
      return `Ahora puedes empezar la misión con ${p.pase} pasivas.`;
    },
    alternar(id) {
      const p = leer();
      if (!alternarPasiva(p, id)) {
        if (!p.pas[id]) return '';
        return `Solo puedes llevar ${p.pase}. Quita una${costoEspacioPasiva(p) ? ' o compra otro espacio' : ' primero'}.`;
      }
      guardar();
      return p.pasl.includes(id) ? `Empezarás la misión con ${nombre(id)}.` : `Ya no llevas ${nombre(id)}.`;
    },
  };
}
