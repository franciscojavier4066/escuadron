export const RAMAS = [
  {
    n: 'Filo',
    col: '#ff6b6b',
    d: 'Daño y remates',
    k: { id: 'triada', n: 'Golpe trino', d: 'Cada tercer ataque básico hace 50 % de daño extra.' },
    f: [
      [
        { id: 'sed', n: 'Sed de sangre', d: '+5 % de robo de vida' },
        { id: 'agudo', n: 'Filo agudo', d: '+6 % de crítico' },
      ],
      [
        { id: 'remate', n: 'Remate', d: '+15 % de daño a enemigos con menos de 35 % de vida' },
        { id: 'primer', n: 'Primer corte', d: '+20 % de daño a enemigos con la vida completa' },
      ],
      [
        { id: 'frenesi', n: 'Frenesí', d: 'Al matar, +20 % de vel. de ataque por 3 s' },
        { id: 'verdugo', n: 'Verdugo', d: '+12 % de daño a jefes y guardianes' },
      ],
      [
        { id: 'festin', n: 'Festín', d: 'Al matar, recuperas 3 % de tu vida' },
        { id: 'brutal', n: 'Brutalidad', d: '+6 % de daño' },
      ],
    ],
  },
  {
    n: 'Bastión',
    col: '#38bdf8',
    d: 'Aguante y protección',
    k: {
      id: 'piedra',
      n: 'Corazón de piedra',
      d: 'Al bajar de 40 % de vida ganas un escudo de 30 % de tu vida máxima por 6 s (una vez cada 40 s).',
    },
    f: [
      [
        { id: 'gruesa', n: 'Piel gruesa', d: '+8 de armadura' },
        { id: 'velo', n: 'Velo arcano', d: '+8 de res. mágica' },
      ],
      [
        { id: 'muro', n: 'Muralla', d: '−6 % de daño recibido' },
        { id: 'raices', n: 'Raíces', d: 'Regeneras 0.5 % de vida extra por segundo' },
      ],
      [
        { id: 'vital', n: 'Vitalidad', d: '+6 % de vida máxima' },
        { id: 'coraza', n: 'Coraza', d: '+60 de escudo máximo' },
      ],
      [
        { id: 'aliento', n: 'Segundo aliento', d: 'Al revivir regresas con 30 % más de vida' },
        { id: 'ultimo', n: 'Último bastión', d: '+25 de armadura y res. mágica con menos de 30 % de vida' },
      ],
    ],
  },
  {
    n: 'Arcano',
    col: '#c084fc',
    d: 'Habilidades',
    k: { id: 'eco', n: 'Eco arcano', d: 'Al usar Q, W, E o R sueltas una onda que hace 40 % de tu ataque a tu alrededor.' },
    f: [
      [
        { id: 'fluido', n: 'Flujo', d: '+6 % de velocidad de habilidades' },
        { id: 'poder', n: 'Poder rúnico', d: '+10 % de daño de habilidades' },
      ],
      [
        { id: 'sifon', n: 'Sifón', d: 'Tus habilidades te curan 4 % del daño que hacen' },
        { id: 'sabio', n: 'Sabiduría', d: '+12 % de experiencia' },
      ],
      [
        { id: 'lejano', n: 'Precisión lejana', d: '+12 % de daño a enemigos a más de 250 px' },
        { id: 'cercano', n: 'Choque', d: '+10 % de daño a enemigos a menos de 150 px' },
      ],
      [
        { id: 'salto', n: 'Paso etéreo', d: '−25 % de enfriamiento del destello' },
        { id: 'ultimate', n: 'Clímax', d: '+20 % de daño de la R' },
      ],
    ],
  },
  {
    n: 'Viento',
    col: '#4ade80',
    d: 'Movilidad y equipo',
    k: { id: 'rafaga', n: 'Ráfaga', d: 'Después del destello, tus 2 siguientes ataques básicos hacen 60 % de daño extra.' },
    f: [
      [
        { id: 'agil', n: 'Agilidad', d: '+5 % de vel. de movimiento' },
        { id: 'ritmo', n: 'Ritmo', d: '+8 % de vel. de ataque' },
      ],
      [
        { id: 'aura', n: 'Aura de vida', d: 'Aliados a menos de 300 px regeneran 0.5 % de vida por segundo' },
        { id: 'oro', n: 'Buscador', d: '+15 % de oro recogido' },
      ],
      [
        { id: 'esquiva', n: 'Esquiva', d: '8 % de probabilidad de evitar un golpe' },
        { id: 'salvador', n: 'Salvador', d: 'El equipo revive aliados 30 % más rápido' },
      ],
      [
        { id: 'cofre', n: 'Saqueador', d: 'Abres cofres el doble de rápido y te dan 20 % más oro' },
        { id: 'brisa', n: 'Brisa', d: '−10 % de enfriamiento del destello y +3 % de vel. de movimiento' },
      ],
    ],
  },
];
export const FRAG = {
  fza: ['Fuerza', '+3 % de daño'],
  vel: ['Velocidad', '+3 % de vel. de movimiento'],
  ata: ['Ataque', '+4 % de vel. de ataque'],
  vida: ['Vida', '+40 de vida'],
};
export function normRu(u) {
  u = u && typeof u === 'object' ? u : {};
  const b = Number.isInteger(u.b) && u.b >= 0 && u.b < 4 ? u.b : 0;
  return {
    b,
    s: [0, 1, 2, 3].map((i) => (Array.isArray(u.s) && (u.s[i] === 0 || u.s[i] === 1) ? u.s[i] : 0)),
    f: [0, 1].map((i) => (Array.isArray(u.f) && FRAG[u.f[i]] ? u.f[i] : i ? 'vida' : 'fza')),
  };
}
export function runeSet(u) {
  u = normRu(u);
  const B = RAMAS[u.b],
    s = new Set([B.k.id, ...B.f.map((row, i) => row[u.s[i]].id)]),
    f = { fza: 0, vel: 0, ata: 0, vida: 0 };
  u.f.forEach((k) => f[k]++);
  return { s, f };
}
