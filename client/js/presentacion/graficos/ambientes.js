// Suelo, rocas y adornos de los mapas de los mundos nuevos, por su forma (`lay`).
//   suelo: b tonos base · sp motas · dk grietas · em chispas · pud charquito
//   roca: del borde a la luz · deco: [figura, paleta] de escenario.js
const PANTANO = ['#10180a', '#2e4020', '#48602f', '#688743', '#a3bf6a'],
  DECO_PANTANO = [
    ['tuft', 'moho'],
    ['cry', 'hongo'],
    ['bone', 'bone'],
    ['tuft', 'moho'],
  ];
export const AMBIENTES = {
  charcas: { suelo: { b: ['#1a2314', '#1e2917', '#172011'], sp: ['#2d3c20', '#384a27'], dk: '#0e150a', em: '#84cc16' } },
  raices: { suelo: { b: ['#231a14', '#281e17', '#1e1611'], sp: ['#3a2b1e', '#4a3726'], dk: '#120c08', em: '#fb7185' } },
  esporas: { suelo: { b: ['#1b1d26', '#20222d', '#171922'], sp: ['#30384a', '#3b4a3a'], dk: '#0d0f15', em: '#d9f99d' } },
  nido: { suelo: { b: ['#2a1f0e', '#302411', '#241a0b'], sp: ['#4a3716', '#5e461b'], dk: '#140e05', em: '#fbbf24' } },
  larva: { suelo: { b: ['#26161f', '#2c1a24', '#20121a'], sp: ['#43263a', '#3b4a24'], dk: '#13090f', em: '#a3e635' } },
};
for (const k of ['charcas', 'raices', 'esporas', 'nido', 'larva'])
  Object.assign(AMBIENTES[k], { roca: PANTANO, deco: DECO_PANTANO });
export const PALETAS_DECO = {
  moho: { a: '#5f7f34' },
  hongo: { a: '#1a0f16', b: '#9d3b6f', c: '#fbcfe8' },
};
