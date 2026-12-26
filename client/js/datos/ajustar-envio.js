const bytes = (g) => new TextEncoder().encode(JSON.stringify(g)).length;

// Recorta la partida hasta que quepa en `tope` bytes, empezando por lo que menos se nota. Cambia `g` y lo devuelve.
export function ajustarEnvio(g, tope) {
  if (!g) return null;
  // `en` son cuatro números por monstruo de la horda, del más cercano a los héroes al más lejano.
  const horda = (quedan, quita) => {
    if (g.en) g.en = g.en.slice(0, 4 * Math.max(quedan, g.en.length / 4 - quita));
  };
  for (let n = 0; n < 12 && bytes(g) > tope; n++) {
    g.ht = g.ht.slice(-Math.max(2, g.ht.length - 3));
    g.ep = g.ep.slice(0, Math.max(6, g.ep.length - 4));
    g.dr = g.dr.slice(-Math.max(4, g.dr.length - 3));
    g.m = g.m.slice(0, Math.max(14, g.m.length - 3));
    horda(14, 3);
  }
  // Con el equipo completo aún puede no caber: un envío que se pasa no llega a nadie.
  for (let n = 0; n < 10 && bytes(g) > tope; n++) {
    horda(6, 2);
    if (g.sev) g.sev = g.sev.slice(-Math.max(8, g.sev.length - 3));
    if (g.pz) g.pz = g.pz.slice(-Math.max(6, g.pz.length - 4));
    g.m = g.m.slice(0, Math.max(8, g.m.length - 1));
  }
  return g;
}
