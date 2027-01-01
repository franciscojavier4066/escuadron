import { rnd } from '../../dominio/comun/util.js';
import { ENJAMBRE, MON } from '../../dominio/mundos/monstruos.js';
import { SVE, SVP } from '../../dominio/partida/pasivas-catalogo.js';
import { toast } from '../comun/toast.js';
import { bolt, pxb } from '../efectos/crear.js';
import { eventoHabilidad } from '../efectos/habilidades/index.js';
import { eventoTerreno } from '../efectos/terreno.js';
import { eventoPeste } from '../efectos/peste.js';
import { eventoCarmesi } from '../efectos/carmesi.js';
import { eventoVacio } from '../efectos/vacio.js';
import { eventoVigilia } from '../efectos/vigilia.js';
import { eventoTormenta } from '../efectos/tormenta.js';
import { eventoFuria } from '../efectos/furia.js';
import { eventoFranco } from '../efectos/francotirador.js';
import { eventoSorpresa } from '../efectos/sorpresas.js';
import { eventoMeteorito } from '../efectos/meteorito.js';
import { eventoObjeto } from '../efectos/objetos.js';
import { eventoPasiva } from '../efectos/pasivas.js';
import { celebrarEvolucion } from '../efectos/evoluciones.js';
import { eventoHechizo } from '../efectos/hechizos.js';
import { eventoMascota } from '../efectos/mascotas.js';
import { eventoPlanta } from '../efectos/plantas.js';
import { eventoReliquia } from '../efectos/reliquia.js';
import { PAL } from '../efectos/paletas.js';
import { FX, G, idx, setShake } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';

let SVLAST = null;
export function svEvents() {
  const ev = G.sev || [];
  const top = ev.reduce((a, e) => Math.max(a, e[0]), 0);
  if (SVLAST == null || G.mid !== svEvents.mid) {
    svEvents.mid = G.mid;
    SVLAST = top;
    return;
  }
  for (const e of ev) {
    if (e[0] <= SVLAST) continue;
    const [, k, x, y, a, b] = e;
    if (k[0] === 'z') eventoHabilidad(k, x, y, a, b);
    else if (k[0] === 'm') eventoMeteorito(k, x, y, a);
    else if (k[0] === 'f') eventoFuria(k, a);
    else if (k[0] === 'r') eventoFranco(k, x, y, a, b);
    else if (k[0] === 'q') eventoPeste(k, x, y);
    else if (k[0] === 'v') eventoVacio(k, x, y, a);
    else if (k[0] === 'c') eventoCarmesi(k, x, y, a, b);
    else if (k[0] === 'k') eventoVigilia(k, x, y, a, b);
    else if (k[0] === 't') eventoTormenta(k, x, y);
    else if (k[0] === 'x') eventoTerreno(k, x, y, a, b);
    else if (k[0] === 'o') eventoObjeto(k, x, y, a, b);
    else if (k[0] === 's') eventoPasiva(k, x, y, a, b);
    else if (k[0] === 'a') eventoMascota(k, x, y, a, b);
    else if (k[0] === 'i') eventoHechizo(k, x, y, a);
    else if (k[0] === 'n') eventoSorpresa(k, x, y);
    else if (k === 'lr') eventoReliquia(x, y, a);
    else if (k === 'ev') celebrarEvolucion(x, y, a, b);
    else if (k === 'le') eventoPlanta(x, y, a, b);
    else if (k === 'b') {
      bolt(x + rnd(-30, 30), y - 260, x, y, '#fde047', 0.25);
    } else if (k === 'g') {
      bolt(x + rnd(-30, 30), y - 280, x, y, '#7dd3fc', 0.3);
      pxb(x, y, PAL.ice, 12, 160, 0.5, { dr: 2 });
    } else if (k === 'h') {
      pxb(x, y, a === 1 ? PAL.ice : a === 3 ? PAL.nature : PAL.fire, 10, 150, 0.4, { dr: 2 });
    } else if (k === 'p') {
      const P0 = SVP[b];
      if (P0?.riesgo) {
        toast(`⚠ ${a === idx ? 'Firmaste' : `${G.nm[a]} firmó`} el ${P0.n}: los enemigos pegan más a todo el equipo`, 3.2);
        sfx('hit');
      } else if (a === idx && P0) {
        toast(`✦ ${P0.n}`, 1.4);
        sfx('pick');
      }
      FX.push({ k: 'wave', x, y, r: 90, t: 0.4, m: 0.4, pi: a, pal: PAL.gold });
    } else if (k === 'hd') {
      toast('⚠ ¡Emboscada! Viene una horda', 2.2);
      sfx('hit');
      setShake(0.35);
      FX.push({ k: 'flash', c: '#ff3b5c', t: 0.5, m: 0.5 });
    } else if (k === 'hs') {
      setShake(0.5);
      FX.push({ k: 'wave', x, y, r: 600, t: 0.8, m: 0.8, pal: PAL.blood });
      toast(`¡${a} enemigos te rodean!`, 1.8);
    } else if (k === 'hg') {
      toast(`☠ ¡Horda de ${MON[ENJAMBRE[a]].varios}!`, 2);
      sfx('hit');
      setShake(0.25);
    } else if (k === 'e') {
      const E0 = SVE[b];
      if (a === idx && E0) {
        toast(`★ ¡Combinación! ${E0.n}`, 2.6);
        sfx('lvl');
      }
      FX.push(
        { k: 'wave', x, y, r: 260, t: 0.7, m: 0.7, pi: a, pal: PAL.gold },
        { k: 'aura', x, y, r: 40, t: 1.5, m: 1.5, pi: a, pal: PAL.gold },
      );
      setShake(0.2);
    }
  }
  SVLAST = Math.max(SVLAST, top);
}
