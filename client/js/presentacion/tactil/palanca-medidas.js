// Cuentas de la palanca: no tocan la página.
export const RADIO = 46; // hasta dónde llega la perilla desde el centro
const MUERTA = 9; // un dedo quieto tiembla: menos que esto no es caminar

// Desde el centro (cx, cy) hasta el dedo (x, y): hacia dónde camina el héroe y dónde se dibuja la perilla.
export function leerPalanca(cx, cy, x, y) {
  const dx = x - cx,
    dy = y - cy,
    d = Math.hypot(dx, dy);
  if (d < MUERTA) return { rumbo: null, px: dx, py: dy };
  const k = Math.min(1, RADIO / d);
  return { rumbo: { x: dx / d, y: dy / d }, px: dx * k, py: dy * k };
}
