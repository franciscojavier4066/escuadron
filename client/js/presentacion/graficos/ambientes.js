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
// Riscos de pizarra con vetas de cobre. El suelo es frío y oscuro para que resalten el naranja y el amarillo.
const RISCO = ['#0d1019', '#2b3143', '#454e66', '#66718c', '#a3aec4'],
  DECO_RISCO = [
    ['peb', 'pizarra'],
    ['cry', 'topacio'],
    ['peb', 'pizarra'],
    ['bone', 'bone'],
  ];
Object.assign(AMBIENTES, {
  cresta: { suelo: { b: ['#1b2130', '#1f2636', '#181d2a'], sp: ['#2d3649', '#39445a'], dk: '#0e121b', em: '#fde047' } },
  descarga: { suelo: { b: ['#1a1f38', '#1e2440', '#171b31'], sp: ['#2c3560', '#384377'], dk: '#0d1020', em: '#7dd3fc' } },
  canon: { suelo: { b: ['#2a2024', '#2f252a', '#241b1f'], sp: ['#46363a', '#5b4540'], dk: '#140e10', em: '#fdba74' } },
  ciclon: { suelo: { b: ['#1d1a33', '#221f3b', '#19162c'], sp: ['#353063', '#443d7a'], dk: '#0f0d1c', em: '#fde047', slab: 1 } },
  pinaculo: {
    suelo: { b: ['#232634', '#282c3c', '#1e212d'], sp: ['#3c4259', '#4d5570'], dk: '#11131b', em: '#facc15', slab: 1 },
  },
});
for (const k of ['cresta', 'descarga', 'canon', 'ciclon', 'pinaculo'])
  Object.assign(AMBIENTES[k], { roca: RISCO, deco: DECO_RISCO });
for (const k of ['charcas', 'raices', 'esporas', 'nido', 'larva'])
  Object.assign(AMBIENTES[k], { roca: PANTANO, deco: DECO_PANTANO });
export const PALETAS_DECO = {
  moho: { a: '#5f7f34' },
  pizarra: { a: '#0d1019', b: '#454e66', c: '#7c88a6' },
  topacio: { a: '#1a1405', b: '#ca8a04', c: '#fef08a' },
  hongo: { a: '#1a0f16', b: '#9d3b6f', c: '#fbcfe8' },
};
