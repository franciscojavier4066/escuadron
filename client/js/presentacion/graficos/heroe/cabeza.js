import { PMET, PSK, PSKS, PXK, pP, pR } from '../pixel.js';

// Sombreros y yelmos propios del héroe: no se dibujan si lleva un casco encima.
const SE_QUITA = ['helm', 'horns', 'hood', 'hat'];

export function dibujarCabeza(g, h, conCasco) {
  pR(g, 10, 2, 16, 8, h.hair);
  pR(g, 11, 4, 15, 8, PSK);
  pR(g, 15, 4, 15, 8, PSKS);
  pP(g, 12, 6, PXK);
  pP(g, 14, 6, PXK);
  const hd = conCasco && SE_QUITA.includes(h.head) ? '' : h.head;
  if (hd === 'beard') {
    pR(g, 11, 7, 15, 8, h.hair);
    pP(g, 13, 7, PSKS);
  }
  if (hd === 'spiky') {
    if (!conCasco) for (let x = 10; x <= 16; x += 2) pP(g, x, 1, h.hair);
    pP(g, 12, 6, '#b91c1c');
  }
  if (hd === 'helm' || hd === 'horns') {
    pR(g, 10, 2, 16, 8, h.helm);
    pR(g, 11, 6, 15, 6, PXK);
    pR(g, 16, 2, 16, 8, h.helms);
    pR(g, 13, 2, 13, 4, h.helms);
    if (hd === 'horns') {
      pP(g, 9, 3, PMET);
      pP(g, 9, 2, PMET);
      pP(g, 8, 1, PMET);
      pP(g, 17, 3, PMET);
      pP(g, 17, 2, PMET);
      pP(g, 18, 1, PMET);
    }
  }
  if (hd === 'long') {
    pR(g, 10, 4, 10, 10, h.hair);
    pR(g, 16, 4, 16, 10, h.hair);
    pR(g, 11, 4, 15, 4, h.hair);
  }
  if (hd === 'hood') {
    pR(g, 9, 2, 17, 9, h.hood);
    pR(g, 11, 4, 15, 8, PSKS);
    pR(g, 11, 4, 15, 4, '#1e1030');
    pP(g, 12, 6, '#a78bfa');
    pP(g, 14, 6, '#a78bfa');
  }
  if (hd === 'pony') {
    pR(g, 17, 4, 17, 8, h.hair);
    pR(g, 10, 4, 16, 4, '#ef4444');
  }
  if (hd === 'hat') {
    pR(g, 8, 4, 18, 4, '#2b2118');
    pR(g, 10, 1, 16, 3, '#2b2118');
    pR(g, 10, 3, 16, 3, '#b91c1c');
    pR(g, 11, 8, 15, 8, '#6b7280');
  }
  if (hd === 'wizard') {
    pR(g, 11, 7, 15, 8, h.hair);
    pP(g, 13, 8, PSKS);
    if (conCasco) return;
    pR(g, 7, 3, 19, 3, h.hat);
    pR(g, 9, 2, 17, 2, h.hat);
    pR(g, 10, 1, 16, 1, h.hat);
    pR(g, 11, 0, 15, 0, h.hat);
    pR(g, 17, 2, 17, 2, h.hats);
    pR(g, 16, 1, 16, 1, h.hats);
    pR(g, 9, 2, 17, 2, '#facc15');
    pP(g, 13, 0, '#ffd166');
    pP(g, 12, 0, '#ff7a1a');
    pP(g, 14, 0, '#ff7a1a');
  }
  if (hd === 'storm') {
    if (!conCasco)
      for (let x = 10; x <= 16; x += 2) {
        pP(g, x, 1, h.hair);
        pP(g, x + 1, 0, h.hair);
      }
    pR(g, 10, 2, 16, 3, h.hair);
    pR(g, 11, 5, 15, 5, '#facc15');
    pP(g, 12, 5, '#38bdf8');
    pP(g, 14, 5, '#38bdf8');
    pP(g, 13, 8, PSKS);
  }
}
