import { $ } from '../comun/dom.js';

export const cv = $('cv'),
  cx = cv.getContext('2d');
export let W = 800,
  H2 = 600;
function resize() {
  const d = Math.min(2, devicePixelRatio || 1);
  W = innerWidth;
  H2 = innerHeight;
  cv.width = W * d;
  cv.height = H2 * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
}
export function iniciarLienzo() {
  addEventListener('resize', resize);
  resize();
}
