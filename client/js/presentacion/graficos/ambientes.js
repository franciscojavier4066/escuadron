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
// Piedra rota sobre la nada: morados apagados, para que resalten el blanco y el rosa de los peligros.
const RESTO = ['#080512', '#231a45', '#3a2d6b', '#5a4a95', '#9a8bd0'],
  DECO_RESTO = [
    ['cry', 'cry'],
    ['peb', 'peb'],
    ['skull', 'skull'],
    ['peb', 'peb'],
  ];
Object.assign(AMBIENTES, {
  borde: { suelo: { b: ['#1a1430', '#1e1737', '#161129'], sp: ['#2e244f', '#3a2e62'], dk: '#0a0716', em: '#a78bfa' } },
  astral: { suelo: { b: ['#131a36', '#17203f', '#10162e'], sp: ['#25305c', '#303d72'], dk: '#080b1a', em: '#67e8f9' } },
  sineco: { suelo: { b: ['#1d1d28', '#22222f', '#181822'], sp: ['#33334a', '#40405c'], dk: '#0c0c14', em: '#c4b5fd' } },
  anillo: { suelo: { b: ['#1c1238', '#211641', '#170f2f'], sp: ['#352564', '#44307d'], dk: '#0b0718', em: '#e879f9', slab: 1 } },
  nucleo: { suelo: { b: ['#22102c', '#281434', '#1c0d25'], sp: ['#42204f', '#552a64'], dk: '#0e0613', em: '#f0abfc', slab: 1 } },
});
for (const k of ['borde', 'astral', 'sineco', 'anillo', 'nucleo']) Object.assign(AMBIENTES[k], { roca: RESTO, deco: DECO_RESTO });
for (const k of ['charcas', 'raices', 'esporas', 'nido', 'larva'])
  Object.assign(AMBIENTES[k], { roca: PANTANO, deco: DECO_PANTANO });
// Piedra gótica vino y gris. `aviso`: color de las zonas de peligro, porque el rojo de siempre no se distingue aquí.
const GOTICO = ['#0c060a', '#2c2229', '#473840', '#6b5861', '#a89aa1'],
  DECO_GOTICO = [
    ['skull', 'skull'],
    ['bone', 'bone'],
    ['peb', 'losa'],
    ['cry', 'rubi'],
  ];
Object.assign(AMBIENTES, {
  cripta: { suelo: { b: ['#21161d', '#261a22', '#1d1319'], sp: ['#382731', '#46303d'], dk: '#0f080c', em: '#fb7185', slab: 1 } },
  claustro: {
    suelo: { b: ['#1f1a2b', '#241e32', '#1b1625'], sp: ['#352c49', '#43385b'], dk: '#0e0b15', em: '#e879f9', slab: 1 },
  },
  azufre: { suelo: { b: ['#2a1712', '#301b15', '#24130f'], sp: ['#4a2a1e', '#5c3424'], dk: '#140a07', em: '#fde047' } },
  cadenas: { suelo: { b: ['#22202a', '#272530', '#1d1b24'], sp: ['#3a3746', '#494558'], dk: '#100f15', em: '#fda4af', slab: 1 } },
  catedral: {
    suelo: { b: ['#2a0f1a', '#30121e', '#240c16'], sp: ['#4a1b2d', '#5e2238'], dk: '#13060b', em: '#fecdd3', slab: 1 },
  },
});
for (const k of ['cripta', 'claustro', 'azufre', 'cadenas', 'catedral'])
  Object.assign(AMBIENTES[k], { roca: GOTICO, deco: DECO_GOTICO, aviso: '#fde047' });
// Tierra pisada de un campamento, de la tarde a la noche del último asalto.
const MURALLA = ['#0f1116', '#33363f', '#4f5461', '#717888', '#adb4c4'],
  DECO_CAMPO = [
    ['tuft', 'moho'],
    ['peb', 'pizarra'],
    ['bone', 'bone'],
    ['peb', 'pizarra'],
  ];
Object.assign(AMBIENTES, {
  perimetro: { suelo: { b: ['#1f2216', '#242819', '#1b1e13'], sp: ['#343a23', '#42492c'], dk: '#101209', em: '#fbbf24' } },
  muralla: { suelo: { b: ['#26201a', '#2c251e', '#211b16'], sp: ['#3f352a', '#504334'], dk: '#130f0b', em: '#fbbf24' } },
  cataclismo: { suelo: { b: ['#211a24', '#271f2b', '#1c161f'], sp: ['#3a2d3f', '#4a3344'], dk: '#0f0b11', em: '#fb923c' } },
});
for (const k of ['perimetro', 'muralla', 'cataclismo']) Object.assign(AMBIENTES[k], { roca: MURALLA, deco: DECO_CAMPO });
// Guaridas: la versión más oscura y honda de cada mundo.
Object.assign(AMBIENTES, {
  cienaga: {
    suelo: { b: ['#12200f', '#152612', '#0f1b0d'], sp: ['#2a4520', '#35582a'], dk: '#080f06', em: '#bef264', pud: 1 },
    roca: PANTANO,
    deco: DECO_PANTANO,
  },
  fosa: {
    suelo: { b: ['#0c1f38', '#0f2542', '#0a1a30'], sp: ['#1f4468', '#2b5a86'], dk: '#06101f', em: '#a5f3fc', frost: 1 },
    roca: ['#06182b', '#245a86', '#3f83b5', '#7cc0e6', '#e6f4ff'],
    deco: [
      ['cry', 'cryi'],
      ['peb', 'pebi'],
      ['bone', 'bone'],
      ['peb', 'pebi'],
    ],
  },
  nidotrueno: {
    suelo: { b: ['#191a33', '#1d1e3c', '#15162b'], sp: ['#30335f', '#3e4279'], dk: '#0b0c1b', em: '#fde047' },
    roca: RISCO,
    deco: DECO_RISCO,
  },
  nada: {
    suelo: { b: ['#120a22', '#160d2a', '#0e081b'], sp: ['#2c1a4c', '#3a2363'], dk: '#06030d', em: '#f0abfc', slab: 1 },
    roca: RESTO,
    deco: DECO_RESTO,
  },
  mausoleo: {
    suelo: { b: ['#1d0c14', '#230f19', '#180a11'], sp: ['#3a1625', '#4b1c2f'], dk: '#0c0408', em: '#fda4af', slab: 1 },
    roca: GOTICO,
    deco: DECO_GOTICO,
    aviso: '#fde047',
  },
});
// Con qué color se avisa el peligro en ese suelo, si no es el rojo de siempre.
export const avisoDeSuelo = (lay) => AMBIENTES[lay]?.aviso;
export const PALETAS_DECO = {
  moho: { a: '#5f7f34' },
  pizarra: { a: '#0d1019', b: '#454e66', c: '#7c88a6' },
  topacio: { a: '#1a1405', b: '#ca8a04', c: '#fef08a' },
  losa: { a: '#0c060a', b: '#473840', c: '#7c6770' },
  rubi: { a: '#1a0509', b: '#9f1239', c: '#fda4af' },
  hongo: { a: '#1a0f16', b: '#9d3b6f', c: '#fbcfe8' },
};
