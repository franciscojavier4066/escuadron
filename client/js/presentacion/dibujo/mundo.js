import { WW } from '../../dominio/comun/constantes.js';
import { clamp, rnd } from '../../dominio/comun/util.js';
import { minimapaEnLienzo } from './minimapa-lugar.js';
import { CURM, FCELL, FCOLS, FROWS, WH, ZN, gateY, mapOf } from '../../dominio/mundos/mapa.js';
import { MON } from '../../dominio/mundos/monstruos.js';
import { RIVH, inRiver, rivY, rivers } from '../../dominio/mundos/rios.js';
import { QC, idec } from '../../dominio/objetos/calidad.js';
import { ITEMS } from '../../dominio/objetos/catalogo.js';
import { CHT, UPG } from '../../dominio/objetos/cofres.js';
import { $ } from '../comun/dom.js';
import { tactil } from '../comun/tactil.js';
import { drawRockPx, envDeco, groundPat, lavaImg } from './escenario.js';
import { dibujarSueloTerreno, dibujarTormenta, dibujarTormentaMinimapa, dibujarViento } from './terreno.js';
import { dibujarNubes, dibujarSueloPeste } from './peste.js';
import { dibujarSueloTormenta } from './tormenta.js';
import { dibujarProyectilVacio, dibujarSueloVacio } from './vacio.js';
import { dibujarEclipse, dibujarSueloCarmesi } from './carmesi.js';
import { dibujarEvoluciones } from './evoluciones.js';
import { drawPlayer } from './jugadores.js';
import { dibujarVitales } from './vitales.js';
import { dibujarPlantas, dibujarPlantasMinimapa } from './plantas.js';
import { dibujarAlimento, dibujarAlimentoMinimapa, dibujarMascotas } from './mascotas.js';
import { dibujarPistaReliquia, dibujarReliquia, dibujarReliquiaMinimapa } from './reliquia.js';
import { dibujarRumbo, dibujarRumboMinimapa } from './rumbo.js';
import { dibujarSellosLlevados, dibujarSellosMinimapa, dibujarSueloSellos } from './sellos.js';
import { dibujarFlechasFranco, dibujarFrancosMinimapa, dibujarLaseres, dibujarRifles } from './francotiradores.js';
import { dibujarCaida, dibujarMeteoritoMinimapa, dibujarSueloMeteorito, meteoritosDe } from './meteorito.js';
import { dibujarDisparosTorres, dibujarEstructuras, dibujarFlechasVigilia, dibujarVigiliaMinimapa } from './vigilia.js';
import { dibujarProyectilHelado } from './monstruos-glaciar.js';
import { drawMonster } from './monstruos.js';
import { drawShipFx } from './nave.js';
import { dibujarSombras } from './sombras.js';
import { deadArrows, drawBoulder, drawChest, drawMeteor } from './objetos.js';
import { PXC, PXQ, dibujarSueloHabilidades, drawFXpx } from '../efectos/dibujar.js';
import { avisoDeSuelo } from '../graficos/ambientes.js';
import { SLOTC, drawFig } from '../graficos/figuras.js';
import { drawHeroSpr } from '../graficos/heroes-sprites.js';
import { IIMG } from '../graficos/objetos-iconos.js';
import { TITLE, drawTitleBg } from '../menu/titulo.js';
import { posOf } from '../partida/actualizar.js';
import { FX, G, L, MV, PART, TXT, camX, camY, idx, marker, setCamX, setCamY, setShake, shake, stars } from '../partida/estado.js';
import { H2, W, cx } from '../partida/lienzo.js';
import { FOG, reveal } from '../partida/niebla.js';

// Lo que conviene encontrar en el minimapa: fisuras, altares y gólems.
const GRANDES = { Vg: '#f0abfc', Xt: '#fde047', Xg: '#fb7185' };
const MARGEN = { t: 90, b: 220 }, // lo que se ve más allá del mapa, para que la barra no tape al héroe
  MARGEN_TACTIL = { t: 150, b: 90 };
export function drawWorld(t, dt) {
  const CPAD = tactil() ? MARGEN_TACTIL : MARGEN;
  const p = L ? { x: L.x, y: L.y } : { x: WW / 2, y: WH / 2 };
  setCamX(WW > W ? clamp(p.x - W / 2, 0, WW - W) : (WW - W) / 2);
  setCamY(WH + CPAD.t + CPAD.b > H2 ? clamp(p.y - (H2 - CPAD.b + CPAD.t) / 2, -CPAD.t, WH - H2 + CPAD.b) : (WH - H2) / 2);
  let sx = 0,
    sy = 0;
  if (shake > 0) {
    setShake(shake - dt);
    sx = rnd(-6, 6) * shake;
    sy = rnd(-6, 6) * shake;
  }
  // Fuera del mapa no se dibuja nada: sin esto, los destellos se quedan pintados ahí.
  cx.fillStyle = '#060918';
  cx.fillRect(0, 0, W, H2);
  cx.save();
  cx.translate(-camX + sx, -camY + sy);
  cx.fillStyle = groundPat();
  cx.fillRect(0, 0, WW, WH);
  cx.imageSmoothingEnabled = false;
  if (CURM.drag) {
    const LI = lavaImg();
    for (let k = 0; k < 14; k++) {
      const xx = (k * 977 + 300) % WW,
        yy = (k * 2711 + 500) % WH;
      cx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 2 + k);
      cx.drawImage(LI, Math.round(xx - 72), Math.round(yy - 26), 144, 52);
    }
    cx.globalAlpha = 1;
  }
  if (CURM.ice) {
    const sh = (t * 40) % 32;
    for (const rv of rivers()) {
      if (rv.y + RIVH + 60 < camY || rv.y - RIVH - 60 > camY + H2) continue;
      for (let x = Math.floor(camX / 8) * 8; x < camX + W + 8; x += 8) {
        const yc = Math.round(rivY(rv, x + 4) / 4) * 4,
          y0 = yc - RIVH,
          hh = RIVH * 2;
        cx.fillStyle = '#cfeaff';
        cx.fillRect(x, y0 - 8, 8, 12);
        cx.fillStyle = '#2a64a0';
        cx.fillRect(x, y0 + 4, 8, hh - 8);
        cx.fillStyle = '#1a467a';
        cx.fillRect(x, y0 + 28, 8, hh - 56);
        cx.fillStyle = '#cfeaff';
        cx.fillRect(x, y0 + hh - 4, 8, 12);
        if (((x + Math.floor(sh)) >> 3) % 6 === 0) {
          cx.fillStyle = '#7dc4f4';
          cx.fillRect(x, yc - 12 + ((x >> 3) % 3) * 12, 8, 4);
        }
      }
    }
  }
  for (const d of envDeco()) {
    if (CURM.ice && inRiver(d.x, d.y)) continue;
    if (d.x < camX - 60 || d.x > camX + W + 60 || d.y < camY - 60 || d.y > camY + H2 + 60) continue;
    cx.drawImage(d.im, Math.round(d.x), Math.round(d.y), d.im.width * 4, d.im.height * 4);
  }
  dibujarSueloTerreno(t);
  if (G) dibujarSueloPeste(t);
  if (G) dibujarSueloTormenta(t);
  if (G) dibujarSueloVacio(t);
  if (G) dibujarSueloCarmesi(t);
  if (G)
    for (const o of mapOf(G.mid)) {
      if (o.x + o.r < camX - 20 || o.x - o.r > camX + W + 20 || o.y + o.r < camY - 20 || o.y - o.r > camY + H2 + 20) continue;
      drawRockPx(o);
    }
  cx.strokeStyle = '#ff7a1a88';
  cx.lineWidth = 4;
  cx.strokeRect(2, 2, WW - 4, WH - 4);
  if (G) {
    // círculos de revivir
    G.pl.forEach((s, i) => {
      if (!s[6] || s[15]) return;
      const c = SLOTC[i];
      cx.fillStyle = c + '18';
      cx.strokeStyle = c;
      cx.lineWidth = 2;
      cx.setLineDash([10, 8]);
      cx.beginPath();
      cx.arc(s[17], s[18], 130, 0, 7);
      cx.fill();
      cx.stroke();
      cx.setLineDash([]);
      cx.lineWidth = 6;
      cx.beginPath();
      cx.arc(s[17], s[18], 130, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, s[7] / 100));
      cx.stroke();
      cx.font = '700 14px "Chakra Petch",sans-serif';
      cx.textAlign = 'center';
      cx.fillStyle = c;
      cx.fillText('Revivir a ' + String(G.nm[i]).slice(0, 16), s[17], s[18] + 150);
    });
    dibujarSueloSellos(t);
    for (const me of meteoritosDe(G)) dibujarSueloMeteorito(me, t, dt);
    dibujarEstructuras(t);
    for (const a of G.aw) {
      if (a[6]) {
        drawMeteor(a, t);
        continue;
      }
      const al = a[4],
        // Sobre el hielo, un aviso celeste no se distingue: ahí todos van en rojo. En un suelo rojo van en amarillo.
        propio = avisoDeSuelo(CURM.lay),
        c = al ? '#ff7a1a' : a[5] && !CURM.ice ? '#7dd3fc' : propio || '#ff3b5c';
      cx.fillStyle = c + (CURM.ice || propio ? '40' : '22');
      cx.strokeStyle = c;
      cx.lineWidth = 2;
      cx.beginPath();
      cx.arc(a[0], a[1], a[2], 0, 7);
      cx.fill();
      cx.stroke();
      cx.fillStyle = c + '55';
      cx.beginPath();
      cx.arc(a[0], a[1], (a[2] * a[3]) / 100, 0, 7);
      cx.fill();
    }
    for (const c of G.ch || []) drawChest(c, t);
    dibujarPlantas(t);
    dibujarAlimento(t);
    dibujarReliquia(t);
    for (const p of G.pz || []) {
      const al = Math.min(1, p[4] / 10),
        c = p[3] ? '#a3e635' : '#65a30d';
      cx.save();
      cx.globalAlpha = 0.28 * al;
      cx.fillStyle = c;
      cx.beginPath();
      cx.ellipse(p[0], p[1], p[2], p[2] * 0.55, 0, 0, 7);
      cx.fill();
      cx.globalAlpha = 0.6 * al;
      cx.strokeStyle = p[3] ? '#fb923c' : '#84cc16';
      cx.lineWidth = 2;
      cx.stroke();
      if (Math.random() < 0.15)
        PART.push({
          x: p[0] + rnd(-p[2], p[2]) * 0.7,
          y: p[1] + rnd(-p[2], p[2]) * 0.35,
          vx: 0,
          vy: -rnd(20, 50),
          t: 0.6,
          m: 0.6,
          c: p[3] ? '#fb923c' : '#bef264',
          s: 4,
        });
      cx.restore();
    }
    for (const d of G.dr) {
      const [, ty, x, y, v, ow] = d,
        b = Math.sin(t * 4 + x) * 3;
      if ((ty === 'i' || ty === '?') && ow >= 0 && G.nm[ow] != null) {
        const oc = SLOTC[ow],
          mine = ow === idx;
        cx.save();
        cx.globalAlpha = mine ? 1 : 0.55;
        cx.strokeStyle = oc;
        cx.lineWidth = mine ? 3 : 2;
        cx.setLineDash(mine ? [] : [5, 5]);
        cx.beginPath();
        cx.ellipse(x, y + 16, 22, 8, 0, 0, 7);
        cx.stroke();
        cx.setLineDash([]);
        cx.font = '700 11px Inter,sans-serif';
        cx.textAlign = 'center';
        cx.fillStyle = oc;
        cx.fillText(mine ? 'Para ti' : String(G.nm[ow]).slice(0, 12), x, y + 36);
        if (mine) {
          cx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 5);
          cx.fillStyle = oc;
          cx.beginPath();
          cx.moveTo(x, y - 40 + b);
          cx.lineTo(x - 7, y - 50 + b);
          cx.lineTo(x + 7, y - 50 + b);
          cx.fill();
        }
        cx.restore();
      }
      cx.save();
      cx.translate(x, y + b);
      if (ty === 'g') {
        cx.fillStyle = '#ffd166';
        cx.shadowColor = '#ffd166';
        cx.shadowBlur = 10;
        cx.beginPath();
        cx.arc(0, 0, 7, 0, 7);
        cx.fill();
        cx.shadowBlur = 0;
        cx.fillStyle = '#8a5a00';
        cx.font = '700 9px Inter';
        cx.textAlign = 'center';
        cx.fillText('$', 0, 3);
      } else if (ty === '?') {
        const g = 0.5 + 0.5 * Math.sin(t * 5);
        cx.shadowColor = '#facc15';
        cx.shadowBlur = 12 + 8 * g;
        cx.fillStyle = '#7c2d12';
        cx.fillRect(-14, -14, 28, 28);
        cx.fillStyle = '#f59e0b';
        cx.fillRect(-12, -12, 24, 24);
        cx.shadowBlur = 0;
        cx.fillStyle = '#fde68a';
        cx.fillRect(-12, -12, 24, 4);
        cx.fillStyle = '#fff';
        cx.fillRect(-5, -8, 10, 3);
        cx.fillRect(3, -6, 3, 5);
        cx.fillRect(-1, -2, 4, 3);
        cx.fillRect(-1, 4, 4, 4);
      } else if (ty === 'i') {
        const dq = idec(v),
          c = ITEMS[dq.i]?.col || '#fff';
        if (dq.q) {
          cx.strokeStyle = QC[dq.q];
          cx.lineWidth = 2;
          cx.beginPath();
          cx.arc(0, 0, 17 + Math.sin(t * 5) * 2, 0, 7);
          cx.stroke();
        }
        const im = IIMG[ITEMS[dq.i]?.id];
        if (im && im.complete) {
          cx.shadowColor = c;
          cx.shadowBlur = 16;
          cx.imageSmoothingEnabled = false;
          cx.drawImage(im, -16, -16, 32, 32);
          cx.shadowBlur = 0;
        } else {
          cx.rotate(t * 2);
          cx.shadowColor = c;
          cx.shadowBlur = 18;
          cx.fillStyle = c;
          cx.fillRect(-9, -9, 18, 18);
          cx.shadowBlur = 0;
          cx.strokeStyle = '#fff';
          cx.lineWidth = 2;
          cx.strokeRect(-9, -9, 18, 18);
        }
      } else {
        const c = UPG[ty]?.[1] || '#fff';
        cx.strokeStyle = c;
        cx.fillStyle = c + '44';
        cx.lineWidth = 2;
        cx.beginPath();
        cx.arc(0, 0, 10, 0, 7);
        cx.fill();
        cx.stroke();
        cx.fillStyle = c;
        cx.font = '700 11px Inter';
        cx.textAlign = 'center';
        cx.fillText({ c: '%', h: '+', s: '◆', a: 'A', m: 'M' }[ty] || '?', 0, 4);
      }
      cx.restore();
    }
    dibujarSueloHabilidades(cx, t);
    dibujarLaseres(t);
    for (const v of MV.values()) drawMonster(v, t);
    dibujarRifles();
    dibujarDisparosTorres(t);
    for (const e of G.ep) {
      if (e[3]) {
        drawBoulder(e[0], e[1], t);
        continue;
      }
      if (e[4] === 'v') {
        dibujarProyectilVacio(e, t);
        continue;
      }
      if (e[4]) {
        dibujarProyectilHelado(e);
        continue;
      }
      const ec = e[2] ? '#bae6fd' : '#c77dff';
      cx.fillStyle = ec;
      cx.shadowColor = ec;
      cx.shadowBlur = 10;
      cx.beginPath();
      cx.arc(e[0], e[1], 7, 0, 7);
      cx.fill();
    }
    cx.shadowBlur = 0;
    dibujarMascotas(t, dt);
    dibujarSombras(t);
    G.ps.forEach((_, i) => drawPlayer(i, posOf(i), t));
    dibujarSellosLlevados(t);
    for (const p of G.sp || []) {
      const c = p[2] === 1 ? '#7dd3fc' : p[2] === 3 ? '#a3e635' : '#ff7a1a';
      cx.save();
      cx.shadowColor = c;
      cx.shadowBlur = 14;
      cx.fillStyle = c;
      if (p[2] === 1) {
        cx.translate(p[0], p[1]);
        cx.rotate(t * 8);
        cx.fillRect(-6, -6, 12, 12);
        cx.fillStyle = '#fff';
        cx.fillRect(-2, -2, 4, 4);
      } else {
        cx.beginPath();
        cx.arc(p[0], p[1], 8, 0, 7);
        cx.fill();
        cx.fillStyle = '#fde68a';
        cx.beginPath();
        cx.arc(p[0], p[1], 4, 0, 7);
        cx.fill();
      }
      cx.restore();
      if (Math.random() < 0.6) PART.push({ x: p[0], y: p[1], vx: rnd(-20, 20), vy: rnd(-20, 20), t: 0.3, m: 0.3, c, s: 4 });
    }
    (G.so || []).forEach((o, i) => {
      if (!o) return;
      const pp = posOf(i),
        tt = performance.now() / 1000;
      dibujarEvoluciones(o[4], pp, tt);
      if (o[0] || o[1]) {
        const n = o[1] ? 6 : o[0],
          r = o[1] ? 120 : 95,
          sp = o[1] ? 4.2 : 3.2;
        for (let k = 0; k < n; k++) {
          const a = tt * sp + (k * 6.283) / n,
            bx = pp.x + Math.cos(a) * r,
            by = pp.y + Math.sin(a) * r;
          cx.save();
          cx.translate(bx, by);
          cx.rotate(a + Math.PI / 2);
          if (o[1]) {
            cx.shadowColor = '#fb923c';
            cx.shadowBlur = 16;
            cx.fillStyle = '#fb923c';
            cx.beginPath();
            cx.arc(0, 0, 10, 0, 7);
            cx.fill();
            cx.fillStyle = '#fde68a';
            cx.beginPath();
            cx.arc(0, 0, 5, 0, 7);
            cx.fill();
          } else {
            cx.fillStyle = '#94a3b8';
            cx.fillRect(-3, -12, 6, 24);
            cx.fillStyle = '#f8fafc';
            cx.fillRect(-1, -12, 2, 20);
          }
          cx.restore();
        }
      }
      if (o[2]) {
        cx.save();
        cx.globalAlpha = 0.18 + 0.08 * Math.sin(tt * 6);
        cx.fillStyle = '#65a30d';
        cx.beginPath();
        cx.arc(pp.x, pp.y, 90, 0, 7);
        cx.fill();
        cx.globalAlpha = 0.6;
        cx.strokeStyle = '#a3e635';
        cx.lineWidth = 2;
        cx.setLineDash([6, 6]);
        cx.lineDashOffset = -tt * 20;
        cx.stroke();
        cx.restore();
      }
      if (o[3]) {
        cx.save();
        cx.fillStyle = '#a8a29e';
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * 6.283 + tt;
          cx.save();
          cx.translate(pp.x + Math.cos(a) * 40, pp.y + Math.sin(a) * 40);
          cx.rotate(a);
          cx.beginPath();
          cx.moveTo(8, 0);
          cx.lineTo(0, -3);
          cx.lineTo(0, 3);
          cx.fill();
          cx.restore();
        }
        cx.restore();
      }
    });
  }
  {
    const PS = 3,
      pw = Math.ceil(W / PS) + 2,
      ph = Math.ceil(H2 / PS) + 2;
    if (PXC.width !== pw || PXC.height !== ph) {
      PXC.width = pw;
      PXC.height = ph;
    }
    const q = PXQ;
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.clearRect(0, 0, pw, ph);
    const ox = Math.round((camX - sx) / PS),
      oy = Math.round((camY - sy) / PS);
    q.setTransform(1 / PS, 0, 0, 1 / PS, -ox, -oy);
    q.imageSmoothingEnabled = false;
    drawFXpx(q, t, dt);
    cx.save();
    cx.translate(ox * PS, oy * PS);
    cx.imageSmoothingEnabled = false;
    cx.drawImage(PXC, 0, 0, pw * PS, ph * PS);
    cx.globalCompositeOperation = 'lighter';
    cx.globalAlpha = 0.35;
    cx.drawImage(PXC, 0, 0, pw * PS, ph * PS);
    cx.restore();
    cx.globalAlpha = 1;
  }
  if (G) for (const me of meteoritosDe(G)) dibujarCaida(me, t);
  dibujarTormenta(t);
  if (G && L) dibujarNubes(p, t);
  if (marker && marker.t > 0) {
    marker.t -= dt;
    cx.strokeStyle = '#4ade80';
    cx.lineWidth = 2;
    cx.globalAlpha = marker.t * 2;
    cx.beginPath();
    cx.arc(marker.x, marker.y, 14 * (1.4 - marker.t), 0, 7);
    cx.stroke();
    cx.globalAlpha = 1;
  }
  if (G) {
    for (const P of G.pl.map((st, i) => (st[15] || st[6] ? null : posOf(i)))) if (P) reveal(P.x, P.y, 620);
    for (let g = G.gz || 0; g < ZN - 1; g++) {
      const y = gateY(g),
        op = g > (G.gz || 0);
      cx.save();
      cx.setLineDash([22, 14]);
      cx.lineWidth = op ? 2 : 5;
      cx.strokeStyle = op ? '#ff5a5f55' : '#ff5a5f';
      cx.shadowColor = '#ff5a5f';
      cx.shadowBlur = op ? 0 : 14;
      cx.beginPath();
      cx.moveTo(0, y);
      cx.lineTo(WW, y);
      cx.stroke();
      cx.restore();
      if (!op) {
        cx.fillStyle = '#ff8a8f';
        cx.font = '700 18px "Chakra Petch",sans-serif';
        cx.textAlign = 'center';
        for (let x = 300; x < WW; x += 600)
          cx.fillText(CURM.tower ? 'Paso bloqueado · supera el reto del piso' : 'Paso bloqueado · derrota al subjefe', x, y + 28);
      }
    }
    const c0 = Math.max(0, Math.floor(camX / FCELL)),
      c1 = Math.min(FCOLS - 1, Math.floor((camX + W) / FCELL)),
      r0 = Math.max(0, Math.floor(camY / FCELL)),
      r1 = Math.min(FROWS - 1, Math.floor((camY + H2) / FCELL));
    cx.fillStyle = '#04050c';
    for (let j = r0; j <= r1; j++)
      for (let i = c0; i <= c1; i++)
        if (!FOG[j * FCOLS + i]) {
          const n =
            (i > 0 && FOG[j * FCOLS + i - 1]) ||
            (i < FCOLS - 1 && FOG[j * FCOLS + i + 1]) ||
            (j > 0 && FOG[(j - 1) * FCOLS + i]) ||
            (j < FROWS - 1 && FOG[(j + 1) * FCOLS + i]);
          cx.globalAlpha = n ? 0.82 : 0.96;
          cx.fillRect(i * FCELL - 1, j * FCELL - 1, FCELL + 2, FCELL + 2);
        }
    cx.globalAlpha = 1;
  }
  if (G) drawShipFx(t);
  if (G && G.pt) {
    const [px, py] = G.pt;
    cx.save();
    cx.translate(px, py);
    for (let k = 0; k < 5; k++) {
      cx.globalAlpha = 0.25 + k * 0.12;
      cx.strokeStyle = ['#7c2d12', '#c2410c', '#f97316', '#fb923c', '#fde68a'][k];
      cx.lineWidth = 8;
      cx.beginPath();
      cx.ellipse(0, 0, 95 - k * 16 + Math.sin(t * 4 + k) * 4, 120 - k * 20 + Math.cos(t * 3 + k) * 4, 0, 0, 7);
      cx.stroke();
    }
    cx.globalAlpha = 1;
    cx.fillStyle = '#1a0505cc';
    cx.beginPath();
    cx.ellipse(0, 0, 30, 45, 0, 0, 7);
    cx.fill();
    if (Math.random() < 0.6)
      PART.push({ x: px + rnd(-80, 80), y: py + rnd(-100, 100), vx: 0, vy: -60, t: 0.8, m: 0.8, c: '#fb923c', s: 6 });
    cx.font = '700 16px "Chakra Petch",sans-serif';
    cx.textAlign = 'center';
    cx.fillStyle = '#fdba74';
    cx.fillText('Catacumba del Dragón', 0, -140);
    cx.font = '600 12px Inter,sans-serif';
    cx.fillText('Entren todos aquí', 0, 150);
    cx.restore();
  }
  dibujarRumbo(t);
  cx.textAlign = 'center';
  for (const x of TXT) {
    cx.globalAlpha = Math.min(1, x.t * 2);
    cx.fillStyle = x.c;
    cx.font = `700 ${x.z}px "Chakra Petch",sans-serif`;
    cx.fillText(x.s, x.x, x.y);
  }
  cx.globalAlpha = 1;
  dibujarVitales(); // sobre los números de daño, para que no tapen tu nivel
  cx.restore();
  for (const f of FX)
    if (f.k === 'flash') {
      cx.globalAlpha = (f.t / f.m) * 0.35;
      cx.fillStyle = f.c;
      cx.fillRect(0, 0, W, H2);
      cx.globalAlpha = 1;
    }
  dibujarViento(t, dt);
  if (G) dibujarEclipse(t);
  // minimapa
  if (G) {
    const { x: mx, y: my, w: mw, h: mh } = minimapaEnLienzo(),
      s = mw / WW;
    cx.fillStyle = '#0d1330d9';
    cx.fillRect(mx, my, mw, mh);
    cx.strokeStyle = '#25305f';
    cx.lineWidth = 1;
    cx.strokeRect(mx, my, mw, mh);
    cx.strokeStyle = '#ffffff55';
    cx.strokeRect(mx + camX * s, my + camY * s, W * s, H2 * s);
    cx.fillStyle = '#7d8ce0aa';
    for (const o of mapOf(G.mid)) {
      cx.beginPath();
      cx.arc(mx + o.x * s, my + o.y * s, Math.max(2, o.r * s), 0, 7);
      cx.fill();
    }
    cx.fillStyle = '#04050ce6';
    for (let j = 0; j < FROWS; j++)
      for (let i = 0; i < FCOLS; i++)
        if (!FOG[j * FCOLS + i]) cx.fillRect(mx + i * FCELL * s, my + j * FCELL * s, FCELL * s + 0.5, FCELL * s + 0.5);
    cx.strokeStyle = '#ff5a5f';
    cx.lineWidth = 1;
    for (let g = G.gz || 0; g < ZN - 1; g++) {
      const y = my + gateY(g) * s;
      cx.beginPath();
      cx.moveTo(mx, y);
      cx.lineTo(mx + mw, y);
      cx.stroke();
    }
    for (const v of MV.values()) {
      cx.fillStyle = MON[v.t].boss ? '#ff7a1a' : GRANDES[v.t] || '#ff5a5f';
      cx.fillRect(
        mx + v.x * s - 1.5,
        my + v.y * s - 1.5,
        MON[v.t].boss || GRANDES[v.t] ? 6 : 3,
        MON[v.t].boss || GRANDES[v.t] ? 6 : 3,
      );
    }
    dibujarVigiliaMinimapa(mx, my, s, t);
    for (const me of meteoritosDe(G)) dibujarMeteoritoMinimapa(me, mx, my, s, t);
    dibujarTormentaMinimapa(mx, my, s);
    dibujarSellosMinimapa(mx, my, s, t);
    dibujarFrancosMinimapa(mx, my, s, t);
    dibujarRumboMinimapa(mx, my, s, t);
    dibujarReliquiaMinimapa(mx, my, s, t);
    dibujarPlantasMinimapa(mx, my, s);
    dibujarAlimentoMinimapa(mx, my, s);
    for (const c of G.ch || []) {
      if (c[4] === 3 || !FOG[Math.floor(c[3] / FCELL) * FCOLS + Math.floor(c[2] / FCELL)]) continue;
      const col = CHT[c[1]].col;
      cx.fillStyle = col;
      cx.fillRect(mx + c[2] * s - 3, my + c[3] * s - 3, 6, 6);
      if (c[4] === 1) {
        cx.strokeStyle = '#ff5a5f';
        cx.strokeRect(mx + c[2] * s - 4.5, my + c[3] * s - 4.5, 9, 9);
      }
    }
    const pu = performance.now() / 1000;
    G.ps.forEach((_, i) => {
      const st = G.pl[i];
      if (st[15]) return;
      const p = st[6] ? { x: st[17], y: st[18] } : posOf(i);
      cx.fillStyle = SLOTC[i];
      cx.beginPath();
      cx.arc(mx + p.x * s, my + p.y * s, st[6] ? 2.5 : 3.5, 0, 7);
      cx.fill();
      if (st[6]) {
        cx.strokeStyle = SLOTC[i];
        cx.lineWidth = 1.5;
        cx.beginPath();
        cx.arc(mx + p.x * s, my + p.y * s, 4 + 4 * ((pu * 1.5) % 1), 0, 7);
        cx.stroke();
      }
    });
    deadArrows(pu);
    dibujarPistaReliquia(pu);
    dibujarFlechasFranco(pu);
    dibujarFlechasVigilia(pu);
  }
}
export function drawMenuBg(t) {
  if (TITLE) {
    drawTitleBg(t);
    return;
  }
  cx.fillStyle = '#060918';
  cx.fillRect(0, 0, W, H2);
  let g = cx.createRadialGradient(W * 0.8, H2 * 0.2, 0, W * 0.8, H2 * 0.2, Math.max(W, H2) * 0.6);
  g.addColorStop(0, 'rgba(255,122,26,.18)');
  g.addColorStop(1, 'rgba(255,122,26,0)');
  cx.fillStyle = g;
  cx.fillRect(0, 0, W, H2);
  g = cx.createRadialGradient(W * 0.1, H2 * 0.9, 0, W * 0.1, H2 * 0.9, Math.max(W, H2) * 0.5);
  g.addColorStop(0, 'rgba(76,90,240,.22)');
  g.addColorStop(1, 'rgba(76,90,240,0)');
  cx.fillStyle = g;
  cx.fillRect(0, 0, W, H2);
  for (const s of stars) {
    cx.globalAlpha = 0.3 + s.z * 0.6;
    cx.fillStyle = '#dfe6ff';
    cx.fillRect((((s.x * W - t * 8 * s.z) % W) + W) % W, s.y * H2, s.z * 1.8, s.z * 1.8);
  }
  cx.globalAlpha = 1;
  const sh = [
    ['luchador', 0.62, 0.3],
    ['tanque', 0.78, 0.45],
    ['tirador', 0.9, 0.22],
    ['soporte', 0.7, 0.6],
  ];
  sh.forEach(([r, x, y], k) => {
    cx.save();
    cx.translate(W * x + Math.sin(t + k) * 10, H2 * y + Math.cos(t * 0.8 + k) * 8);
    cx.rotate(Math.sin(t * 0.5 + k) * 0.06);
    cx.scale(1.3, 1.3);
    if (!drawHeroSpr(r, { sw: Math.sin(t * 3 + k) })) {
      drawFig(r);
      cx.strokeStyle = SLOTC[k];
      cx.lineWidth = 2.4;
      cx.lineJoin = 'round';
      cx.lineCap = 'round';
      cx.stroke();
    }
    cx.restore();
  });
}
export function iniciarMedidas() {
  setInterval(() => {
    if (tactil()) return; // ahí los paneles no van arriba y abajo sino en las esquinas
    const b = $('bottom');
    if (b && b.offsetHeight) MARGEN.b = b.offsetHeight + 24;
    const w = $('wave');
    if (w && w.offsetHeight) MARGEN.t = w.offsetTop + w.offsetHeight + 16;
  }, 500);
}
