import { rnd } from '../../comun/util.js';
import { DIF } from '../../mundos/dificultad.js';
import { CURM } from '../../mundos/mapa.js';
import { APOYOS_ENEMIGOS, HORDA_VIGILIA, centroVigilia } from '../../mundos/vigilia/defensa.js';
import { cuantosEnjambre } from '../enjambre.js';
import { enemigosConPacto } from '../pacto.js';
import { ponerFijo } from '../terreno/estructuras.js';

// Lo que acompaña a cada oleada: la horda de enemigos pequeños y las construcciones que levantan en los flancos.
// La horda cuenta para limpiar la oleada; las construcciones no: siguen ahí hasta que las rompen.
export function prepararRefuerzos(h, heroes) {
  const V = h.vg,
    [base, cada] = HORDA_VIGILIA.cuantos,
    n = Math.round((base + cada * heroes) * DIF[h.df | 0].cnt * enemigosConPacto(h) * (1 + HORDA_VIGILIA.crece * (V.ola - 1))),
    tipos = Array.from({ length: HORDA_VIGILIA.tipos }, V.bolsas.horda);
  // Por turnos, para que no falte ninguno de los tipos que tocan.
  V.horda.push(...Array.from({ length: n }, (_, i) => tipos[i % tipos.length]));
  if (V.ola >= APOYOS_ENEMIGOS.desde) V.apoyos += CURM.vigilia.apoyos;
}
export const cabeOtroDeHorda = (h, heroes) => cuantosEnjambre(h) < HORDA_VIGILIA.juntos[0] + HORDA_VIGILIA.juntos[1] * heroes;

const ANGULO = { este: 0, sur: Math.PI / 2, oeste: Math.PI, norte: -Math.PI / 2 };
export function pasoApoyos(h, dt) {
  const V = h.vg;
  V.saleApoyo = (V.saleApoyo || 0) - dt;
  if (!V.apoyos || V.saleApoyo > 0) return;
  V.saleApoyo = APOYOS_ENEMIGOS.entre;
  if (h.mons.filter((m) => m.apoyo && m.hp > 0).length >= APOYOS_ENEMIGOS.juntos) return;
  const c = centroVigilia(),
    a = ANGULO[V.lados[Math.floor(Math.random() * V.lados.length)]] + rnd(-0.6, 0.6),
    d = rnd(...APOYOS_ENEMIGOS.lejos),
    m = ponerFijo(h, V.bolsas.apoyo(), c.x + Math.cos(a) * d, c.y + Math.sin(a) * d);
  if (!m) return;
  V.apoyos--;
  Object.assign(m, { apoyo: 1, oleada: 1, suelta: 2 });
}
