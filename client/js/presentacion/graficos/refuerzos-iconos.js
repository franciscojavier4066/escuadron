import { iconoDeLetras } from './icono-letras.js';

// Iconos de las pasivas que refuerzan al héroe, del Pacto de Sangre, de Retorno Veloz y de la Flecha Rastreadora, en el mismo orden que en SVP.
const DIBUJOS = {
  eco: [
    ['#9f1239', '#fb7185', '#ffffff'],
    ['.aaaaaa.', 'a......a', 'a.bbbb.a', 'a.bccb.a', 'a.bccb.a', 'a.bbbb.a', 'a......a', '.aaaaaa.'],
  ],
  filo: [
    ['#7f1d1d', '#e2e8f0', '#ffffff', '#f87171'],
    ['......bc', '.....bcb', '....bcb.', '...bcb..', 'a.bcb...', '.aab..d.', '.aa..ddd', 'a..a..d.'],
  ],
  cadencia: [
    ['#b45309', '#fcd34d', '#ffffff'],
    ['a...a...', 'ba..ba..', 'cba.cba.', '.cba.cba', '.cba.cba', 'cba.cba.', 'ba..ba..', 'a...a...'],
  ],
  rebote: [
    ['#5b21b6', '#a78bfa', '#ffffff'],
    ['aa....aa', 'aca..aca', '.ba..ab.', '.bb..bb.', '..b..b..', '..bbbb..', '...cc...', '..a..a..'],
  ],
  piel: [
    ['#14532d', '#4ade80', '#dcfce7'],
    ['c..cc..c', '.abbbba.', '.bbccbb.', 'cbbccbbc', 'cbbbbbbc', '.abbbba.', '..abba..', 'c..cc..c'],
  ],
  aislante: [
    ['#134e4a', '#2dd4bf', '#f0fdfa'],
    ['..aaaa..', '.abbbba.', 'abb.cbba', 'ab.cc.ba', 'abcccbba', 'abbc.bba', '.abbbba.', '..aaaa..'],
  ],
  reserva: [
    ['#1e3a8a', '#93c5fd', '#ffffff', '#ef4444'],
    ['aaaaaaaa', 'abbccbba', 'abbccbba', 'accccca.', 'abbccbba', 'addddda.', '.addda..', '..aaa...'],
  ],
  firme: [
    ['#5b3716', '#d6a36a', '#fde8c8'],
    ['.aaaa...', '.abca...', '.abba...', '.abba...', '.abbaaa.', '.abbbcba', '.aaaaaaa', 'c.c.c.c.'],
  ],
  brisa: [
    ['#0e7490', '#67e8f9', '#ffffff'],
    ['...bbb..', '..b..cb.', '.....cb.', 'bbbbbb..', '........', 'aabbbbb.', '......cb', '...abbb.'],
  ],
  mana: [
    ['#312e81', '#818cf8', '#e0e7ff'],
    ['...aa...', '..abba..', '..abba..', '.abbbba.', 'abcbbbba', 'abcbbbba', '.abccba.', '..aaaa..'],
  ],
  cazador: [
    ['#92400e', '#fbbf24', '#ffffff', '#1c1917'],
    ['...aa...', '..aaaa..', '.abbbba.', 'abcddcba', 'abcddcba', '.abbbba.', '..aaaa..', '...aa...'],
  ],
  pulso: [
    ['#166534', '#86efac', '#ffffff'],
    ['.aa..aa.', 'abbaabba', 'abbcbbba', 'cccbcbcc', 'abbbcbba', '.abbbba.', '..abba..', '...aa...'],
  ],
  pacto: [
    ['#7f1d1d', '#ff3b5c', '#ffd5dc', '#12060a'],
    ['a......a', 'ba.aa.ab', '.bbbbbb.', '.bddddb.', '.bcddcb.', '.bbddbb.', '..bccb..', '...bb...'],
  ],
  retorno: [
    ['#86198f', '#f0abfc', '#ffffff'],
    ['...bb...', '..bccb..', '.bccccb.', 'bbbccbbb', '..bccb..', '..bccb..', 'a..bb..a', '.aaaaaa.'],
  ],
  rastreador: [
    ['#3f6212', '#a3ff5c', '#ffffff'],
    ['..bbbbbb', '...bcccb', '....bccb', '...bcbcb', '..bcb.bb', '.bcb...b', 'a.b.....', 'aa.a....'],
  ],
};
export const ICONOS_REFUERZO = Object.values(DIBUJOS).map(iconoDeLetras);
export const ORDEN_REFUERZOS = Object.keys(DIBUJOS);
