import { prof, saveProf } from '../../datos/perfil-repositorio.js';
import { crearCodigo, me, myPeer, push, rcode, roster, setHostG, syncMe } from '../../datos/sala.js';
import { CLS, ROLES } from '../../dominio/heroes/heroes.js';
import { wpOf } from '../../dominio/mundos/progreso.js';
import { ITEM } from '../../dominio/objetos/catalogo.js';
import { KIND, KINDN, SLOTMAX, equipLo, slotPrice } from '../../dominio/objetos/equipo.js';
import { BAGMAX, BAGST } from '../../dominio/objetos/mejora.js';
import { GEMLV, GEMS, SOCK } from '../../dominio/objetos/piedras.js';
import { FRAG, normRu } from '../../dominio/objetos/runas.js';
import { SETS } from '../../dominio/objetos/sets.js';
import { newHost } from '../../dominio/partida/crear.js';
import { setH } from '../../dominio/partida/estado.js';
import { snap } from '../../dominio/partida/resumen.js';
import { $ } from '../comun/dom.js';
import { INV_SEL, flashMsg, renderArsenal, setINV_SEL } from './arsenal.js';
import { openCfg, setCtl } from './controles.js';
import { openEnc } from './enciclopedia.js';
import { flashForja } from './forja.js';
import { nameT, renderHero, setNameT } from './heroe.js';
import { smUpgrade } from './herrero.js';
import { renderLobby } from './lobby.js';
import { openAch } from './logros.js';
import { renderRunes } from './runas.js';
import { joinCode, leaveCode } from './sala.js';
import { despertarAudio } from '../sonido/efectos.js';

export function iniciarMenu() {
  $('pname').value = prof.name;
  $('pname').addEventListener('input', (e) => {
    prof.name = e.target.value.slice(0, 16);
    clearTimeout(nameT);
    setNameT(
      setTimeout(() => {
        prof.name = prof.name.trim() || 'Piloto';
        saveProf();
        syncMe();
        renderLobby();
      }, 500),
    );
  });
  $('heroBtns').addEventListener('click', (e) => {
    const b = e.target.closest('[data-h]');
    if (!b || !ROLES[b.dataset.h]) return;
    prof.role = b.dataset.h;
    saveProf();
    syncMe();
    renderHero();
    renderLobby();
  });
  $('roleBtns').addEventListener('click', (e) => {
    const b = e.target.closest('[data-r]');
    if (!b) return;
    if (CLS(prof.role) === b.dataset.r) return;
    prof.role = b.dataset.r;
    saveProf();
    syncMe();
    renderHero();
    renderLobby();
  });
  $('slots').addEventListener('click', (e) => {
    if (e.target.closest('[data-bs]')) {
      if (prof.gold < slotPrice(prof.slots + 1) || prof.slots >= SLOTMAX) {
        flashMsg('Necesitas ' + slotPrice(prof.slots + 1) + ' de oro para otro espacio.');
        return;
      }
      prof.gold -= slotPrice(prof.slots + 1);
      prof.slots++;
      saveProf();
      renderHero();
      renderArsenal();
      return;
    }
    const b = e.target.closest('[data-un]');
    if (!b) return;
    prof.lo = prof.lo.filter((x) => x !== b.dataset.un);
    saveProf();
    syncMe();
    renderHero();
    renderArsenal();
  });
  $('inv').addEventListener('click', (e) => {
    {
      const g = e.target.closest('[data-isel]');
      if (g && INV_SEL !== g.dataset.isel) {
        setINV_SEL(g.dataset.isel);
        renderArsenal();
        return;
      }
    }
    const b = e.target.closest('[data-eq]') || e.target.closest('[data-isel]');
    if (!b) return;
    if (!b.dataset.eq) b.dataset.eq = b.dataset.isel;
    const id = b.dataset.eq;
    if (prof.lo.includes(id)) prof.lo = prof.lo.filter((x) => x !== id);
    else {
      const q = equipLo(prof.lo, id);
      if (!q.old && prof.lo.length >= prof.slots) {
        flashMsg('Tus ' + prof.slots + ' espacios están llenos: quita uno o compra otro espacio.');
        return;
      }
      prof.lo = q.lo;
      if (q.old)
        flashMsg(`Solo puedes llevar un objeto de tipo ${KINDN[KIND[id]]}: cambiaste ${ITEM[q.old].n} por ${ITEM[id].n}.`);
    }
    saveProf();
    syncMe();
    renderHero();
    renderArsenal();
  });
  $('inv').addEventListener('click', (e) => {
    const a = e.target.closest('[data-sock]'),
      u = e.target.closest('[data-unsock]');
    if (a) {
      const id = a.dataset.sock,
        k = a.dataset.g;
      if (prof.sk[id] || !(prof.gm[k] > 0) || !SOCK[id]) return;
      prof.gm[k]--;
      prof.sk[id] = k;
      flashMsg(`Colocaste ${GEMS[k].n}: funciona desde nivel ${GEMLV}.`);
    } else if (u) {
      const id = u.dataset.unsock,
        k = prof.sk[id];
      if (!k) return;
      prof.gm[k] = (prof.gm[k] || 0) + 1;
      delete prof.sk[id];
    } else return;
    saveProf();
    syncMe();
    renderHero();
    renderArsenal();
  });
  $('bagBox').addEventListener('click', (e) => {
    const b = e.target.closest('[data-bag]');
    if (!b) return;
    const [i, d] = b.dataset.bag.split(':').map(Number);
    const nb = prof.bag.slice();
    nb[i] = Math.max(0, Math.min(prof.mat[i], nb[i] + d));
    if (nb.reduce((a, n) => a + Math.ceil(n / BAGST), 0) > BAGMAX) return;
    prof.bag = nb;
    saveProf();
    renderLobby();
  });
  $('roomBox').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rc]');
    if (!b) return;
    const k = b.dataset.rc;
    if (k === 'new') joinCode(crearCodigo());
    else if (k === 'join') joinCode(($('rcIn') || {}).value);
    else if (k === 'leave') leaveCode();
    else if (k === 'copy') {
      const ok = () => {
        b.textContent = '¡Copiado!';
        setTimeout(() => {
          b.textContent = 'Copiar código';
        }, 1500);
      };
      try {
        navigator.clipboard.writeText(rcode).then(ok, () => {
          $('rcMsg').textContent = 'Cópialo a mano: ' + rcode;
        });
      } catch (_) {
        $('rcMsg').textContent = 'Cópialo a mano: ' + rcode;
      }
    }
  });
  $('roomBox').addEventListener('keydown', (e) => {
    if (e.target.id === 'rcIn' && e.key === 'Enter') {
      e.preventDefault();
      joinCode(e.target.value);
    }
    e.stopPropagation();
  });
  $('encBtn').addEventListener('click', () => openEnc());
  $('cfgBtn').addEventListener('click', openCfg);
  $('achBtn').addEventListener('click', openAch);
  $('encX').addEventListener('click', () => {
    $('enc').style.display = 'none';
  });
  $('enc').addEventListener('click', (e) => {
    if (e.target.id === 'enc') {
      $('enc').style.display = 'none';
      return;
    }
    {
      const u = e.target.closest('[data-smup]');
      if (u) {
        smUpgrade(u.dataset.smup);
        return;
      }
    }
    {
      const c = e.target.closest('[data-ctl]');
      if (c) {
        setCtl(c.dataset.ctl);
        return;
      }
    }
    const b = e.target.closest('[data-et]');
    if (b) openEnc(b.dataset.et);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('enc').style.display !== 'none') $('enc').style.display = 'none';
  });
  $('forja').addEventListener('click', (e) => {
    const f = e.target.closest('[data-forja]');
    if (f) {
      const it = ITEM[f.dataset.forja];
      if (!it || !it.set || prof.items[it.id]) return;
      const mk = SETS[it.set].mat;
      if ((prof[mk] || 0) < 10) {
        flashForja(`Te faltan ${SETS[it.set].matn}: necesitas 10.`);
        return;
      }
      prof[mk] -= 10;
      prof.items[it.id] = 1;
      saveProf();
      renderArsenal();
      renderHero();
      flashForja(`Forjaste ${it.n} con 10 ${SETS[it.set].matn}. Ya está en tu inventario.`);
    }
  });
  $('shop').addEventListener('click', (e) => {
    {
      const f = e.target.closest('[data-forja]');
      if (f) {
        const it = ITEM[f.dataset.forja];
        if (!it || !it.set || prof.items[it.id]) return;
        const mk = SETS[it.set].mat;
        if ((prof[mk] || 0) < 10) return;
        prof[mk] -= 10;
        prof.items[it.id] = 1;
        saveProf();
        renderArsenal();
        renderHero();
        flashMsg(`Forjaste ${it.n} con 10 ${SETS[it.set].matn}.`);
        return;
      }
    }
    const b = e.target.closest('[data-buy]');
    if (!b) return;
    const it = ITEM[b.dataset.buy];
    if (prof.items[it.id]) {
      flashMsg(`Ya tienes ${it.n}: solo puedes tener uno.`);
      return;
    }
    if (prof.gold < it.p) return;
    prof.gold -= it.p;
    prof.items[it.id] = 1;
    saveProf();
    renderArsenal();
    flashMsg(`Compraste ${it.n}.`);
  });
  $('runes').addEventListener('click', (e) => {
    const u = (prof.ru = normRu(prof.ru));
    let b;
    if ((b = e.target.closest('[data-rb]'))) {
      const nb = +b.dataset.rb;
      if (nb !== u.b) {
        u.b = nb;
        u.s = [0, 0, 0, 0];
      }
    } else if ((b = e.target.closest('[data-rs]'))) {
      const [q, j] = b.dataset.rs.split(':').map(Number);
      u.s[q] = j;
    } else if ((b = e.target.closest('[data-rf]'))) {
      const [i, k] = b.dataset.rf.split(':');
      if (FRAG[k]) u.f[+i] = k;
    } else return;
    saveProf();
    syncMe();
    renderRunes();
  });
  $('worldSel').addEventListener('click', (e) => {
    const w = e.target.closest('[data-wd]'),
      m = e.target.closest('[data-mp]');
    if (w && !w.disabled) {
      const wi = +w.dataset.wd,
        b = wpOf(prof, wi);
      let mi = b.findIndex((x) => x < 0);
      if (mi < 0) mi = 0;
      me.wm = [wi, mi];
      push(true);
      renderLobby();
    } else if (m && !m.disabled) {
      me.wm = [me.wm[0], +m.dataset.mp];
      push(true);
      renderLobby();
    }
  });
  $('diffBtns').addEventListener('click', (e) => {
    const b = e.target.closest('[data-df]');
    if (!b || b.disabled) return;
    me.df = +b.dataset.df;
    push(true);
    renderLobby();
  });
  $('readyBtn').onclick = () => {
    me.rdy = me.rdy ? 0 : 1;
    me.rt = me.rdy ? Date.now() : 0;
    push(true);
    renderLobby();
    despertarAudio();
  };
  $('startBtn').onclick = () => {
    const R = roster();
    if (!R.length || R[0].peer !== myPeer) return;
    despertarAudio();
    setH(newHost(R));
    setHostG(snap());
    me.rdy = 0;
    push(true);
  };
}
