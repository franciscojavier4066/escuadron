// Los mismos pasos y ayudas de textos.js, para quien juega con el dedo. `c` trae lo que cambia según el jugador.
const PALANCA = 'Arrastra el pulgar en la mitad izquierda de la pantalla.';
const ATACA = (c) =>
  c.auto ? 'Acércate a un monstruo: tu héroe ataca solo.' : 'Acércate a un monstruo y mantén [⚔]. Apunta solo al más cercano.';

export const AYUDA_TACTIL = {
  mover: () => ({ titulo: 'Muévete', texto: PALANCA }),
  mejorar: (c) => ({
    titulo: c.puntos === 1 ? 'Tienes 1 punto de habilidad' : `Tienes ${c.puntos} puntos de habilidad`,
    texto: `Toca una habilidad que brilla en naranja: ${c.mejorables}. Ganas 1 punto por nivel.`,
  }),
  atacar: (c) => ({ titulo: 'Ataca', texto: ATACA(c) }),
  usar: (c) => ({
    titulo: 'Usa tu habilidad',
    texto: c.autoh
      ? 'Acércate a los enemigos: tu héroe la lanza solo. También puedes tocarla tú.'
      : 'Toca la habilidad que aprendiste. Gasta energía y luego se recarga.',
  }),
  avanzar: () => ({
    titulo: 'Avanza por el mapa',
    texto: 'Una flecha te guía unos segundos. Vence al subjefe para abrir el paso; al final te espera el Jefe.',
  }),
};
export const CONTROLES_TACTIL = (c) => [
  'Moverte: arrastra el pulgar en la mitad izquierda',
  c.auto ? 'Atacar: tu héroe ataca solo. Se apaga en [⚙]' : 'Atacar: mantén [⚔]',
  'Habilidades: toca [Q] [W] [E], y [R] desde el nivel 6. Si brillan en naranja, tócalas para subirlas',
  c.autoh ? 'Tu héroe también lanza solo las habilidades. Se apaga en [⚙]' : '¿Que las habilidades salgan solas? Préndelo en [⚙]',
  'Esquivar: [D], hacia donde caminas',
  'Pociones: tócalas; se compran en [🛒]',
  'Inventario: [🎒] · combinaciones: [✦] · salir: [☰]',
];
export const TEXTOS_TACTIL = {
  mover: () => ({ titulo: 'Muévete', texto: `${PALANCA} Llega al círculo naranja.` }),
  atacar: (c) => ({ titulo: 'Ataca', texto: ATACA(c) }),
  aprender: () => ({ titulo: 'Aprende tu primera habilidad', texto: 'Toca [Q], [W] o [E], la que más te guste.' }),
  usar: (c) => ({
    titulo: 'Úsala',
    texto: c.autoh
      ? `Acércate: tu héroe lanza solo «${c.aprendida.nombre}». También puedes tocar [${c.aprendida.tecla}].`
      : `Toca [${c.aprendida.tecla}] para lanzar «${c.aprendida.nombre}» al más cercano. Gasta energía y luego se recarga.`,
  }),
  nivel: () => ({
    titulo: 'Sube de nivel',
    texto: 'Derrota a 3 monstruos. Cada uno llena el aro morado de tu nivel, sobre tu héroe.',
  }),
  mejorar: (c) => ({ titulo: 'Cada nivel te da 1 punto', texto: `Aprende otra habilidad: toca ${c.mejorables}.` }),
  destello: () => ({
    titulo: 'Esquiva con el destello',
    texto: 'Toca [D] para saltar hacia donde caminas. Mientras saltas no te hacen daño.',
  }),
  pocion: (c) => ({
    titulo: 'Cúrate con una poción',
    texto: c.pociones
      ? 'Ya la tienes. Toca la poción verde, abajo, para beberla.'
      : c.tiendaAbierta
        ? 'Compra la «Poción de vida». Se paga con el oro que sueltan los monstruos.'
        : 'Te falta vida. Abre la tienda: toca [🛒].',
  }),
  aprenderR: () => ({ titulo: 'Aprende tu definitiva', texto: 'Ya eres nivel 6. Toca [R]: es tu habilidad más fuerte.' }),
  definitiva: (c) => ({ titulo: 'Lanza la definitiva', texto: `Toca [R] para usar «${c.definitiva}» contra el grupo.` }),
  fin: () => ({
    titulo: '¡Listo para la misión!',
    texto: 'Recuerda esto en las misiones:',
    lista: [
      'Al subir de nivel, toca la habilidad que brilla en naranja para gastar tu punto.',
      'Avanza hacia arriba: vence al subjefe de cada zona y al Jefe del final.',
      'Si un compañero cae, párense todos en su círculo 5 segundos para revivirlo.',
      'Pasa sobre los «?» que sueltan los monstruos para ganar una pasiva.',
    ],
  }),
};
