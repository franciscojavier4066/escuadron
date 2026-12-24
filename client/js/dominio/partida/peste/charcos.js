// Charcos tóxicos de los mapas (`h.charcos`: [{ x, y, r }]). Los que dejan las pasivas de los héroes van en `h.pz`.
export const enCharco = (h, x, y) => (h.charcos || []).some((c) => Math.hypot(c.x - x, c.y - y) < c.r);
