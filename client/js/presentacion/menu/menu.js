import { prof } from '../../datos/perfil-repositorio.js';
import { $ } from '../comun/dom.js';
import { renderArsenal } from './arsenal.js';
import { renderHero } from './heroe.js';
import { renderHist } from './historial.js';
import { renderLobby } from './lobby.js';
import { renderRunes } from './runas.js';

export function renderMenu() {
  $('pname').value = prof.name;
  renderHero();
  renderRunes();
  renderArsenal();
  renderHist();
  renderLobby();
}
