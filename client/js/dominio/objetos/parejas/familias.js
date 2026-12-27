// Cada arma de la Tienda tiene una familia: su par en todos los demás tipos de equipo (pedido de Francisco).
// `par`: las piezas que ya existían y hacen pareja con esa arma; las que faltaban están en cuerpo.js y accesorios.js.
export const FAMILIAS = {
  plasma: {
    arma: 'filo',
    col: '#ff6b6b',
    par: { armadura: 'coraza', botas: 'botas', guantes: 'guantes', amuleto: 'pluma', mano: 'nucleo' },
  },
  chispa: {
    arma: 'varita',
    col: '#67e8f9',
    par: { botas: 'botasm', cinturon: 'cintoa', anillo: 'anillo', amuleto: 'lente', mano: 'tomo' },
  },
  penumbra: { arma: 'daga', col: '#818cf8', par: { botas: 'botasv', capa: 'capav', amuleto: 'ojo' } },
  rompecorazas: {
    arma: 'hacha',
    col: '#fca5a5',
    par: { armadura: 'malla', botas: 'botasg', cinturon: 'cintog', anillo: 'anillof' },
  },
  serrada: { arma: 'serrada', col: '#9ca3af', par: { botas: 'botasa', guantes: 'punos', anillo: 'anillov', amuleto: 'vamp' } },
  vacio: {
    arma: 'cetro',
    col: '#8b5cf6',
    par: { botas: 'botash', capa: 'capa', anillo: 'anillos', amuleto: 'amuleto', mano: 'grimorio' },
  },
  asedio: { arma: 'lanza', col: '#e2e8f0', par: { armadura: 'muralla', cinturon: 'cintot', amuleto: 'corazon' } },
  archimago: { arma: 'baston', col: '#fde047', par: { casco: 'sombrero', amuleto: 'reliquia', mano: 'orbe' } },
  verdugo: { arma: 'espadon', col: '#b91c1c', par: {} },
  eclipse: { arma: 'eclipse', col: '#fbbf24', par: { casco: 'corona', amuleto: 'talisman', mano: 'egida' } },
};
