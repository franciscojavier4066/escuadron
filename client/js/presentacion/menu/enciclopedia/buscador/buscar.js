import { MINIMO, coincide, normalizar, palabrasDe } from './coincidencias.js';

const agrupar = (lista, clave) => {
  const grupos = new Map();
  for (const x of lista) grupos.set(clave(x), [...(grupos.get(clave(x)) || []), x]);
  return [...grupos];
};
const enNombre = (f) => (f.enNombre ? 1 : 0);

// Busca en las fichas { seccion, cabeza, titulo, texto } y las junta por sección y por subtítulo.
// Primero va lo que coincide en el nombre y después lo que solo lo menciona.
export function buscar(fichas, secciones, consulta) {
  const palabras = palabrasDe(consulta);
  if (palabras.join('').length < MINIMO) return null;
  const halladas = fichas
    .filter((f) => coincide(normalizar(`${f.tema} ${f.texto}`), palabras))
    .map((f) => ({ ...f, enNombre: coincide(normalizar(`${f.tema} ${f.titulo}`), palabras) }))
    .sort((a, b) => enNombre(b) - enNombre(a));
  return {
    palabras,
    total: halladas.length,
    accesos: secciones.filter((s) => coincide(normalizar(s.n), palabras)),
    secciones: agrupar(halladas, (f) => f.seccion).map(([id, L]) => ({
      id,
      n: secciones.find((s) => s.id === id).n,
      total: L.length,
      grupos: agrupar(L, (f) => f.cabeza).map(([cabeza, lista]) => ({ cabeza, fichas: lista })),
    })),
  };
}
