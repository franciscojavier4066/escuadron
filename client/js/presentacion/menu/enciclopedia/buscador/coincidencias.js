// Reglas del buscador: sin acentos ni mayúsculas, todas las palabras, y cada una desde su inicio («oro» no encuentra «tesoro»).
export const MINIMO = 2;

const plana = (c) => {
  const x = c.normalize('NFD')[0].toLowerCase()[0];
  return /[a-z0-9]/.test(x) ? x : ' ';
};
// Mantiene el largo del texto: así una posición aquí es la misma en el original.
export const normalizar = (texto) => texto.split('').map(plana).join('');

// «pociones» también encuentra «poción», y «cascos», «casco».
const sinPlural = (p) => [p, p.replace(/s$/, ''), p.replace(/([^aeiou])es$/, '$1')].filter((v, i) => !i || v.length >= 4);
export const palabrasDe = (consulta) =>
  normalizar(consulta)
    .split(' ')
    .filter(Boolean)
    .map((p) => [...new Set(sinPlural(p))]);

const empiezaEn = (texto, raiz) => texto.startsWith(raiz) || texto.includes(' ' + raiz);
export const coincide = (normal, palabras) => palabras.every((raices) => raices.some((r) => empiezaEn(normal, r)));

// Los pedazos del texto que se resaltan: [inicio, fin].
export function tramos(texto, palabras) {
  const normal = normalizar(texto),
    salen = [];
  for (const m of normal.matchAll(/[a-z0-9]+/g)) {
    const largo = Math.max(0, ...palabras.flat().map((r) => (m[0].startsWith(r) ? r.length : 0)));
    if (largo) salen.push([m.index, m.index + largo]);
  }
  return salen;
}
