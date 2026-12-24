import { prof } from '../../datos/perfil-repositorio.js';
import { me, myPeer, peers, room, roomState, roster } from '../../datos/sala.js';
import { clamp } from '../../dominio/comun/util.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { DIF } from '../../dominio/mundos/dificultad.js';
import { LAYN, LENN, WORLDS } from '../../dominio/mundos/mundos.js';
import { mapOpen, worldDone, worldOpen, wpOf } from '../../dominio/mundos/progreso.js';
import { QN } from '../../dominio/objetos/calidad.js';
import { dupInfo } from '../../dominio/partida/crear.js';
import { $, esc } from '../comun/dom.js';
import { mode } from '../comun/modo.js';
import { mapThumb } from '../dibujo/escenario.js';
import { SLOTC } from '../graficos/figuras.js';
import { bagHtml } from './mochila.js';
import { dupMsg } from '../textos.js';

export function renderLobby() {
  if (mode !== 'menu') return;
  const R = roster(),
    all = peers().filter((p) => p.kind !== 'agent');
  const host = R[0];
  const iAmHost = host && host.peer === myPeer;
  const rows = R.map(
    (o, i) =>
      `<div class="mem" style="--c:${SLOTC[i]}"><i></i><span>${esc(String(o.s.nm || 'Piloto').slice(0, 16))}${o.peer === myPeer ? ' (tú)' : ''}${i === 0 ? '<span class="tag">Anfitrión</span>' : ''}</span><small>${esc(ROLES[o.s.rl].hn + ' · ' + ROLES[o.s.rl].n)}</small></div>`,
  );
  for (let i = R.length; i < 5; i++)
    rows.push(`<div class="mem empty"><span></span><span>Lugar libre</span><small></small></div>`);
  $('squad').innerHTML = rows.join('');
  const hdf = host && host.peer !== myPeer ? clamp(host.s.df | 0, 0, 3) : me.df | 0,
    canPick = !host || host.peer === myPeer;
  $('diffBtns').innerHTML = DIF.map(
    (d, i) =>
      `<button type="button" data-df="${i}" style="--dc:${d.col}" aria-pressed="${hdf === i}" ${canPick ? '' : 'disabled'}>${d.n}</button>`,
  ).join('');
  {
    const hwm = host && host.peer !== myPeer && Array.isArray(host.s.wm) ? host.s.wm : me.wm,
      sw = WORLDS[hwm[0]] ? hwm[0] : 0,
      sm = hwm[1] | 0,
      W0 = WORLDS[sw];
    $('worldSel').innerHTML =
      `<h4 class="wsh">Mundo y mapa${canPick ? '' : ' · elige el anfitrión'}</h4><div class="worlds">` +
      WORLDS.map((w, i) => {
        const op = worldOpen(prof, i),
          b = wpOf(prof, i),
          dn = b.filter((x) => x >= 0).length;
        return `<button type="button" class="wbtn" data-wd="${i}" style="--wc:${w.col}" aria-pressed="${sw === i}" ${canPick && op ? '' : 'disabled'}><b>${w.n}</b><small>${w.soon ? 'Próximamente' : !op ? '🔒 Completa el mundo anterior' : worldDone(prof, i) ? 'Completado ✓' : dn + '/' + w.maps.length + ' mapas'}</small></button>`;
      }).join('') +
      `</div>` +
      (W0.maps
        ? `<div class="maps">` +
          W0.maps
            .map((m, i) => {
              const op = mapOpen(prof, sw, i),
                best = wpOf(prof, sw)[i];
              return `<button type="button" class="mbtn" data-mp="${i}" aria-pressed="${sm === i}" ${canPick && op ? '' : 'disabled'}><img class="mth" src="${mapThumb(m.lay, m.boss ? 1 : 0, 0, 1)}" alt=""><b>${i + 1}. ${m.n}${m.boss ? ' <span class="tag">Jefe</span>' + (m.bt === 'Y' ? ' <span class="tag" style="border-color:#7dd3fc;color:#bae6fd">Set de Hielo</span>' : m.bt === 'A' ? ' <span class="tag" style="border-color:#e11d48;color:#fda4af">Herrero</span>' : ' <span class="tag" style="border-color:#f97316;color:#fdba74">Portal al Dragón</span>') : ''}</b><small>${op ? LENN[m.z] + ' · ' + m.z + ' zonas · ' + LAYN[m.lay] : '🔒 Gana el mapa anterior'}${m.pvp && op ? '<br>Todos contra todos. El último héroe en pie gana. Si juegas solo es práctica: aguanta 3 minutos.' : ''}${m.boss && op ? (m.bt === 'A' ? '<br>Siete pisos con retos distintos. Al vencer al Señor del Abismo aparece el herrero: mejora tus objetos hasta +9 con oro y materiales. Lleva materiales en la mochila.' : m.bt === 'Y' ? '<br>Ríos helados que quitan vida: el destello se recarga en 8 s. El Rey Troll de Escarcha suelta el set de Hielo desde Difícil.' : '<br>Desde Difícil, al vencer al Coloso se abre el portal a la Catacumba del Dragón: ahí cae el set de Dragón.') : ''}</small><span class="dots">${DIF.map((d, k) => `<i style="background:${best >= k ? d.col : '#ffffff1a'}" title="${d.n}"></i>`).join('')}</span></button>`;
            })
            .join('') +
          `</div>`
        : '');
  }
  {
    const bx = $('bagBox');
    if (bx) {
      const hw = host && host.peer !== myPeer && Array.isArray(host.s.wm) ? host.s.wm : me.wm;
      {
        const hh = WORLDS[hw[0]]?.id === 'abismo' ? bagHtml() : '';
        if (bx.dataset.h !== hh) {
          bx.dataset.h = hh;
          bx.innerHTML = hh;
        }
      }
    }
  }
  $('readyBtn').textContent = me.rdy ? 'Cancelar listo' : 'Estoy listo';
  $('startBtn').disabled = !iAmHost;
  const watching = all.length - R.length;
  let msg = '';
  if (!me.rdy) msg = R.length >= 5 ? 'El escuadrón está lleno (5).' : 'Pulsa «Estoy listo» para unirte al escuadrón.';
  else if (iAmHost) msg = `Eres el anfitrión: inicia cuando estén todos (${R.length}/5).`;
  else if (host) msg = `Esperando a que ${String(host.s.nm || 'el anfitrión').slice(0, 16)} inicie la misión.`;
  if (roomState !== 'on' && room === null && roomState === 'off') msg += ' Sin sala en línea: la misión será en solitario.';
  if (watching > 0 && roomState === 'on') msg += ` ${watching} más en la sala sin unirse.`;
  {
    const d = DIF[hdf];
    msg += ` Dificultad ${d.n}${`: ${Math.round(d.cnt * 100 - 100)} % más monstruos, ${Math.round(d.hp * 100 - 100)} % más vida, ${Math.round(d.dmg * 100 - 100)} % más daño${d.gold > 1 ? ` y ${Math.round(d.gold * 100 - 100)} % más oro` : ''}${
      hdf
        ? `; objetos ${QN.slice(1)
            .filter((_, k) => d.q[k + 1] > 0)
            .join(' y ')}`
        : ''
    }.`}${canPick ? '' : ' La elige el anfitrión.'}`;
  }
  {
    const d = dupInfo(R.map((o) => o.s.rl));
    if (d.n > 0) msg += ' ⚠ ' + dupMsg(d);
  }
  $('lobbyMsg').textContent = msg;
}
