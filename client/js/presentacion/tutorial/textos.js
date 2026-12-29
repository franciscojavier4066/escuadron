// Lo que dice cada paso. [Q] se muestra como tecla. `c` trae lo que cambia según el jugador:
//   teclado, auto (básico automático), autoh (habilidades automáticas), aprendida { tecla, nombre }, mejorables, definitiva, pociones, tiendaAbierta
const SOLAS =
  'Acércate a los enemigos: tu héroe lanza solo las habilidades que aprendiste. También puedes pulsar su tecla cuando tú quieras.';
export const AYUDA = {
  mover: (c) => ({
    titulo: 'Muévete',
    texto: c.teclado
      ? 'Usa las flechas [←] [↑] [→] [↓]. Tu héroe es el del centro.'
      : 'Da [clic derecho] en el suelo y tu héroe camina hasta ahí. No se mueve con las letras.',
  }),
  mejorar: (c) => ({
    titulo: c.puntos === 1 ? 'Tienes 1 punto de habilidad' : `Tienes ${c.puntos} puntos de habilidad`,
    texto: `Haz clic en el botón naranja que está sobre la habilidad${c.nuevas ? `, o pulsa ${c.nuevas} para aprenderla` : `, o mantén [Mayús] y pulsa ${c.mejorables}`}. Ganas 1 punto por nivel.`,
  }),
  atacar: (c) => ({
    titulo: 'Ataca',
    texto: c.auto
      ? 'Acércate a un monstruo: tienes el ataque automático y tu héroe pega solo.'
      : c.teclado
        ? 'Acércate a un monstruo y mantén [Espacio]. Apuntas solo al más cercano.'
        : 'Pon el cursor sobre un monstruo y mantén [clic izquierdo].',
  }),
  usar: (c) => ({
    titulo: 'Usa tu habilidad',
    texto: c.autoh
      ? SOLAS
      : `Pulsa la tecla de la habilidad que aprendiste, o haz clic en ella${c.teclado ? '' : '. Con la tecla apuntas con el cursor'}. Gasta energía y luego se recarga.`,
  }),
  avanzar: () => ({
    titulo: 'Avanza por el mapa',
    texto:
      'Una flecha te indica el camino unos segundos. Encuentra varios grupos y sale el subjefe: derrótalo para abrir el paso. Al final te espera el Jefe; véncelo para ganar.',
  }),
};
export const CONTROLES = (c) => [
  c.teclado ? 'Moverte: [←] [↑] [→] [↓]' : 'Moverte: [clic derecho] en el suelo',
  c.teclado ? 'Atacar: mantén [Espacio]' : 'Atacar: mantén [clic izquierdo] sobre el enemigo',
  c.auto
    ? 'Ataque automático: prendido, pega solo pero llega menos lejos. Se apaga con [A]'
    : '¿Que ataque solo? Prende el ataque automático con [A]',
  'Subir una habilidad: botón naranja sobre ella, o [Mayús] + [Q] [W] [E] [R]',
  c.autoh
    ? 'Habilidades automáticas: prendidas, tu héroe las lanza solo. Se apagan en [⚙]'
    : '¿Que las habilidades salgan solas? Préndelo en [⚙]',
  'Usar una habilidad: [Q] [W] [E], y [R] desde el nivel 6. También con un clic en ella',
  `Destello para esquivar: [D]${c.teclado ? ', hacia donde caminas' : ', hacia el cursor'}`,
  'Pociones: [1] [2] [3] · se compran en la tienda [T]',
  'Inventario: [I] · combinaciones: [C] · menú: [Esc]',
  `¿Prefieres ${c.teclado ? 'el ratón' : 'las flechas'}? Cámbialo en el botón [⚙]`,
];
export const TEXTOS = {
  mover: (c) => ({
    titulo: 'Muévete',
    texto: c.teclado
      ? 'Usa las flechas [←] [↑] [→] [↓] para llegar al círculo naranja.'
      : 'Da [clic derecho] en el suelo, sobre el círculo naranja, y tu héroe camina hasta ahí.',
  }),
  atacar: (c) => ({
    titulo: 'Ataca',
    texto: c.auto
      ? 'Acércate al monstruo: tienes el ataque automático y tu héroe pega solo al más cercano.'
      : c.teclado
        ? 'Acércate al monstruo y mantén presionado [Espacio]. Apuntas solo al más cercano.'
        : 'Acércate al monstruo, pon el cursor sobre él y mantén [clic izquierdo] para atacar.',
  }),
  aprender: () => ({
    titulo: 'Aprende tu primera habilidad',
    texto: 'Pulsa [Q], [W] o [E], o haz clic abajo en el botón naranja «Aprender» de la que más te guste.',
  }),
  usar: (c) => ({
    titulo: 'Úsala',
    texto: c.autoh
      ? `Acércate: tu héroe lanza solo «${c.aprendida.nombre}». También puedes pulsar [${c.aprendida.tecla}] cuando tú quieras. Gasta energía y luego se recarga.`
      : `Pulsa [${c.aprendida.tecla}] para lanzar «${c.aprendida.nombre}»` +
        (c.teclado
          ? ', o haz clic en ella. Apunta sola al enemigo más cercano.'
          : ' hacia donde está el cursor, o haz clic en ella.') +
        ' Gasta la barra de energía y luego tarda unos segundos en recargarse.',
  }),
  nivel: () => ({
    titulo: 'Sube de nivel',
    texto: 'Derrota a 3 monstruos. Cada uno llena la barra morada; cuando se llena, subes de nivel.',
  }),
  mejorar: (c) => ({
    titulo: 'Cada nivel te da 1 punto',
    texto: `Úsalo ahora para aprender otra habilidad: pulsa ${c.mejorables}, o haz clic en su botón naranja «Aprender».`,
  }),
  destello: (c) => ({
    titulo: 'Esquiva con el destello',
    texto:
      `Pulsa [D] para dar un salto rápido ${c.teclado ? 'hacia donde caminas' : 'hacia el cursor'}.` +
      ' Mientras saltas no te hacen daño. Tarda en recargarse, así que guárdalo para los golpes fuertes.',
  }),
  pocion: (c) => ({
    titulo: 'Cúrate con una poción',
    texto: c.pociones
      ? 'Ya la tienes. Pulsa [1] para beberla y recuperar vida.'
      : c.tiendaAbierta
        ? 'Compra la «Poción de vida». Se paga con el oro que sueltan los monstruos.'
        : 'Te falta vida. Abre la tienda con [T].',
  }),
  aprenderR: () => ({
    titulo: 'Aprende tu definitiva',
    texto:
      'Te subimos al nivel 6. Ahora puedes aprender tu habilidad más fuerte: pulsa [R] o haz clic en su botón naranja «Aprender».',
  }),
  definitiva: (c) => ({
    titulo: 'Lanza la definitiva',
    texto: `Pulsa [R] para usar «${c.definitiva}» contra el grupo, o haz clic en ella.`,
  }),
  fin: () => ({
    titulo: '¡Listo para la misión!',
    texto: 'Ya sabes lo básico. Recuerda esto en las misiones:',
    lista: [
      'Cada vez que subas de nivel, gasta tu punto con el botón naranja que sale sobre tus habilidades, o con [Mayús] + [Q] [W] [E] [R].',
      'Avanza hacia arriba: vence al subjefe de cada zona y al Jefe del final.',
      'Si un compañero cae, párense todos en su círculo 5 segundos para revivirlo.',
      'Toca los «?» que sueltan los monstruos para ganar una pasiva. Con [C] ves cuáles se combinan.',
      'Con [A] prendes o apagas el ataque básico automático: pega solo, pero llega menos lejos.',
      '[T] abre la tienda, [I] el inventario, [H] los controles y [Esc] el menú.',
    ],
  }),
};
