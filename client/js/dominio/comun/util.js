export const rnd = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// Copia de la lista en otro orden.
export function mezclar(lista) {
  const L = [...lista];
  for (let k = L.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [L[k], L[j]] = [L[j], L[k]];
  }
  return L;
}
export const ease = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3),
  easeIn = (x) => Math.pow(clamp(x, 0, 1), 3);
export function srng(s) {
  let h = 1779033703;
  for (const ch of String(s)) {
    h = Math.imul(h ^ ch.charCodeAt(0), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
