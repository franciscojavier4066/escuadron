import { CURM, gateY } from '../mundos/mapa.js';
import { pasoAsedio } from './asedio.js';
import { pasoCofres } from './cofres.js';
import { endHost } from './crear.js';
import { pvShadows, pvTick } from './enfrentamiento.js';
import { pasoEntrenamiento } from './entrenamiento.js';
import { H } from './estado.js';
import { pasoFrancotiradores } from './francotirador.js';
import { pasoTerreno } from './terreno/terreno.js';
import { pasoZonas } from './habilidades/zonas.js';
import { hordeTick, wakePacks } from './grupos.js';
import { pasoHordas } from './hordas.js';
import { pasoSorpresas } from './sorpresas/sorpresas.js';
import { pasoJugador } from './jugadores.js';
import { pasoAlimento } from './mascotas/botin.js';
import { pasoMeteorito } from './meteorito.js';
import { pasoTiempo } from './tiempo.js';
import { pasoMonstruos, pasoQuemaduras } from './monstruos.js';
import { pasoNave } from './nave.js';
import { svWorld } from './pasivas.js';
import { pasoPausa } from './eleccion.js';
import { pasoAreas, pasoProyectiles } from './proyectiles.js';
import { pasoBotin } from './recoger.js';
import { pasoPlantas } from './plantas.js';
import { pasoReliquia } from './reliquia.js';
import { pasoRevivir } from './revivir.js';
import { towerTick } from './torre.js';
import { pasoVigilia } from './vigilia/vigilia.js';

// Un paso de la partida (solo corre en la PC del anfitrión). El orden de las fases importa.
export function hostTick(dt) {
  const h = H;
  if (pasoPausa(h)) return;
  h.t += dt;
  if (h.st !== 'play') return;
  if (CURM.pvp) pvShadows(h);
  for (const P of h.pl) if (!P.left) pasoJugador(h, P, dt);
  const live = h.pl.filter((P) => !P.left && !P.dead);
  if (!live.length) {
    if (h.ex) {
      h.ex.go = h.ex.go || h.ex.t;
    } else {
      endHost(0);
      return;
    }
  }
  if (CURM.pvp) {
    const act = h.pl.filter((P) => !P.left);
    if (act.length >= 2 && live.length <= 1) {
      h.pw = live[0] ? live[0].peer : '';
      endHost(live.length);
      return;
    }
    if (act.length < 2 && h.t >= 180) {
      h.pw = live[0] ? live[0].peer : '';
      endHost(1);
      return;
    }
    pvTick(h, live, dt);
  }
  pasoRevivir(h, live, dt);
  if (h.ex && pasoNave(h, dt)) return;
  {
    const gy = gateY(h.gz);
    for (const P of h.pl) if (!P.dead && P.y < gy + 16) P.y = gy + 16;
  }
  wakePacks(h, live);
  hordeTick(h, live, dt);
  pasoHordas(h, live, dt);
  pasoSorpresas(h, live, dt);
  pasoFrancotiradores(h);
  pasoTiempo(h, live, dt);
  pasoMeteorito(h, live, dt);
  pasoTerreno(h, live, dt);
  if (CURM.tower) {
    towerTick(h, live, dt);
    pasoAsedio(h, live, dt);
  }
  pasoCofres(h, live, dt);
  pasoReliquia(h, live);
  pasoPlantas(h, live, dt);
  pasoAlimento(h, live);
  svWorld(h, dt);
  pasoZonas(h, dt);
  pasoQuemaduras(h, dt);
  pasoMonstruos(h, live, dt);
  pasoProyectiles(h, live, dt);
  pasoAreas(h, live, dt);
  if (h.vg && pasoVigilia(h, live, dt)) return;
  h.mons = h.mons.filter((m) => m.hp > 0 && !m.pv);
  if (h.tt) pasoEntrenamiento(h, dt);
  pasoBotin(h, live, dt);
  for (const x of h.ht) x[5] -= dt;
  h.ht = h.ht.filter((x) => x[5] > 0).slice(-14);
}
