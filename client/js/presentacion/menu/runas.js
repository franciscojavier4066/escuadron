import { prof } from '../../datos/perfil-repositorio.js';
import { FRAG, RAMAS, normRu } from '../../dominio/objetos/runas.js';
import { $ } from '../comun/dom.js';
import { runeSvg } from '../graficos/runas-iconos.js';

export function renderRunes() {
  const u = (prof.ru = normRu(prof.ru)),
    B = RAMAS[u.b],
    el = $('runes');
  el.style.setProperty('--rc', B.col);
  el.innerHTML =
    `<div class="rtabs">${RAMAS.map((b, i) => `<button type="button" data-rb="${i}" aria-pressed="${i === u.b}" style="--rc:${b.col}"><b class="rti">${runeSvg('b' + i, b.col)}${b.n}</b><small>${b.d}</small></button>`).join('')}</div>` +
    `<div class="rkey" style="display:flex;gap:12px;align-items:center">${runeSvg(B.k.id, B.col, 40)}<div><small style="color:var(--mute)">Runa principal</small><b>${B.k.n}</b>${B.k.d}</div></div>` +
    B.f
      .map(
        (row, r) =>
          `<div class="rrow"><span>Fila ${r + 1}</span>${row.map((o, j) => `<button type="button" data-rs="${r}:${j}" aria-pressed="${u.s[r] === j}"><b class="rti">${runeSvg(o.id, u.s[r] === j ? B.col : '#a3acd6')}${o.n}</b><small>${o.d}</small></button>`).join('')}</div>`,
      )
      .join('') +
    [0, 1]
      .map(
        (i) =>
          `<div class="frag"><span>Básico ${i + 1}</span>${Object.entries(FRAG)
            .map(
              ([k, v]) =>
                `<button type="button" data-rf="${i}:${k}" aria-pressed="${u.f[i] === k}"><b class="rti">${runeSvg(k, u.f[i] === k ? '#ffd166' : '#a3acd6', 18)}${v[0]}</b><small>${v[1]}</small></button>`,
            )
            .join('')}</div>`,
      )
      .join('');
}
