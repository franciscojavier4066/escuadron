import { conA } from '../../../dominio/comun/frases.js';
import { PERSISTENTE } from '../../../dominio/mundos/vigilia/defensa.js';
import { MON } from '../../../dominio/mundos/monstruos.js';
import { HORDAS } from '../../../dominio/mundos/hordas.js';
import { BOMBAS, GUSANOS } from '../../../dominio/mundos/sorpresas.js';
import { ASEDIO } from '../../../dominio/mundos/asedio.js';
import { FRANCO } from '../../../dominio/mundos/francotiradores.js';
import { MATERIALES } from '../../../dominio/mundos/materiales.js';
import { METEO, METEORITOS } from '../../../dominio/mundos/meteoritos.js';
import { CRITICO } from '../../../dominio/mundos/criticos.js';
import { guaridaDe, guaridaTras } from '../../../dominio/mundos/guaridas.js';
import { PROB_TESORO } from '../../../dominio/objetos/tesoro.js';
import { SUERTE_PIEDRA } from '../suerte-piedra.js';
import { LAYN, WORLDS } from '../../../dominio/mundos/mundos.js';
import { mapThumb } from '../../dibujo/escenario.js';
import { subjefeDe } from '../../../dominio/mundos/poblacion.js';
import { ROBO, SELLO } from '../../../dominio/mundos/robo.js';
import { EFECTO } from '../../../dominio/objetos/mundos-objetos.js';
import { MATS } from '../../../dominio/objetos/mejora.js';
import { monImg } from '../../graficos/monstruos-sprites.js';
import { dorado as W } from './dorado.js';

const DONDE = {
  m: 'Torre del Abismo, Grieta del Vacío, Bastión Carmesí, meteorito del vacío y el de sangre. Muy rápido y explota al morir: aléjate.',
  k: 'Torre del Abismo, Núcleo del Devorador, Catedral del Eclipse y meteorito del vacío. Su escudo le quita la mitad del daño; al aturdirlo se rompe 4 s.',
  O: 'Torre del Abismo, piso 4. Invoca diablillos mientras siga en pie.',
  A: 'Jefe de la Torre del Abismo. Tres fases: anillos de fuego, luego invoca diablillos y al final hace llover fuego. Al vencerlo aparece el herrero.',
  Di: 'Torre del Abismo, donde salen sin parar en todos los pisos y en el 5 rodean a quien lleva un sello, y hordas de la Grieta del Vacío, el Bastión Carmesí y la Catacumba. Muy rápido y débil.',
  Eq: 'Hordas de Valle Ceniza, Cuenca de Peste, Cumbre de Tormenta, Bastión Carmesí y la Catacumba.',
  Ea: 'Hordas de casi todos los mundos. Dispara de lejos; nunca hay más de 3 a la vez.',
  Eg: 'Hordas al final de los mapas. Lento, pero aguanta mucho más que los demás.',
  Eh: 'Hordas de Glaciar Eco.',
  Mu: 'Hordas de casi todos los mundos. El más rápido y el más débil; vuela sobre las rocas.',
  Ar: 'Hordas de Valle Ceniza y Cuenca de Peste. Rápida y débil.',
  Es: 'Hordas de Valle Ceniza, Cuenca de Peste y Cumbre de Tormenta. Lento y con mucha vida.',
  Dc: 'Hordas de Cumbre de Tormenta, Grieta del Vacío, Bastión Carmesí y la Catacumba. Pega fuerte y corre.',
  An: 'Hordas de Glaciar Eco y Grieta del Vacío. Su daño es mágico y vuela sobre las rocas.',
  Bo: 'Todas las misiones y el Bastión de la Vigilia, desde Difícil. Corre directo hacia ti y explota al tocarte. Si la derribas antes, no explota.',
  Gu: 'Todas las misiones y el Bastión de la Vigilia, desde Difícil. Sale bajo tus pies sin aviso y, a quien siga en su círculo, lo hace más lento y le quita vida sin parar: muévete o derrótalo.',
  r: 'Grupos de monstruos de todos los mapas.',
  e: 'Grupos de monstruos de todos los mapas. Ataca de lejos.',
  z: 'Grupos de monstruos de todos los mapas. Muy rápido y vuela.',
  b: 'Grupos de monstruos de todos los mapas y la Catacumba.',
  h: 'Grupos de monstruos de todos los mapas y la Catacumba. Su hechizo es mágico.',
  S: 'Subjefe: cuida el paso al final de cada zona. En los mapas sin Coloso, uno más grande es el jefe final.',
  J: 'Jefe final del Trono del Coloso (Valle Ceniza). Al vencerlo en Difícil o más se abre el portal a la Catacumba.',
  w: 'Catacumba del Dragón y meteorito de brasa. Escupe fuego de lejos.',
  Y: 'Jefe del Santuario de Escarcha (Glaciar Eco). Aura que ralentiza, aliento helado, bolas de hielo desde el aire y un salto enorme que aplasta al caer.',
  i: 'Glaciar Eco y meteorito de escarcha. Sus proyectiles de hielo te ralentizan.',
  f: 'Glaciar Eco y meteorito de escarcha. Muy rápido.',
  Cr: 'Glaciar Eco, mapas 1 a 4. Se lanza en línea recta y tarda en dar la vuelta: hazte a un lado. En manada es peligroso.',
  Lc: 'Glaciar Eco, mapas 1 a 4. Su carámbano deja 4 s de charco congelado que te frena y te hace resbalar.',
  Go: 'Glaciar Eco, mapas 2 a 5. Cada 6 s golpea el suelo (círculo rojo) y te empuja lejos: cuidado cerca del agua.',
  So: 'Caverna del Eco y Cámara del Núcleo Helado. Sale sobre todo durante la ventisca y trae un doble.',
  Cl: 'Copia translúcida de la Sombra. Si la rompes explota y te enfría: mejor ataca a la Sombra y desaparece sola.',
  Te: 'Glaciar Eco, mapas 3 a 5. Le pone un escudo al enemigo con más vida que tenga cerca. Derrótalo primero.',
  Si: 'Ríos del Santuario y huecos del Puente de las Grietas. Bajo el agua no recibe daño; asoma para lanzar agua o jalarte hacia ella (franja roja).',
  Nu: 'Mini-jefe de la Cámara del Núcleo Helado. Onda que empuja y lluvia de carámbanos; bajo media vida ataca más seguido.',
  D: 'Solo en la Catacumba del Dragón. Aliento de fuego avisado, coletazo, vuelo y lluvia de fuego.',
  Pb: 'Subjefe de las Charcas Ácidas. Sus escupitajos dejan charcos y al morir revienta: aléjate del círculo rojo.',
  Pv: 'Subjefe de la Raíz Podrida. Lanza raíces en fila y clava brotes que lo curan: rómpelos.',
  Pn: 'Subjefe del Túnel de Esporas. Tenerla cerca te envenena y te frena; se deshace y aparece en el círculo marcado. Vuela.',
  Pr: 'Mini-jefe del Nido de Zumbadores. Aguijones en abanico, picada marcada en el suelo y zumbadores a su servicio. Vuela.',
  PL: 'Jefe de la Cuenca de Peste. Veneno en abanico, charcos nuevos y zumbadores; bajo media vida suma un anillo de veneno.',
  Tp: 'Subjefe de la Cresta del Pararrayos y del Pináculo. Suelta dos pulsos, el segundo más ancho: aléjate del todo. Quita energía.',
  Ts: 'Subjefe del Valle de Descarga y del Pináculo. Rápido; siembra rayos en fila y aparece en el círculo marcado.',
  Ta: 'Subjefe del Cañón Estático. Su círculo te empuja lejos: cuidado con las rocas cuando sopla el viento.',
  To: 'Mini-jefe del Ojo del Ciclón. Salta de un círculo marcado a otro y suelta anillos de chispas. Vuela.',
  TH: 'Jefe de la Cumbre de Tormenta. Se eleva 3 s (ahí no recibe daño) y hace caer rayos sobre cada héroe; al bajar golpea donde cae.',
  Vf: 'Subjefe del Borde Fracturado y del Núcleo. Abre una fila de grietas que rompe tu escudo y aparece en el círculo marcado. Vuela.',
  Va: 'Subjefe de la Fisura Astral y del Núcleo. Te jala hacia él y luego golpea a su alrededor: corre en cuanto te jale.',
  Ve: 'Subjefe del Pasillo Sin Eco. Sus gritos dejan zonas de vacío que frenan y hieren.',
  Vs: 'Mini-jefe del Anillo de Gravedad. Jala, deja zonas de vacío y llama diablillos. Vuela.',
  VD: 'Jefe de la Grieta del Vacío. Jala, suelta anillos de daño verdadero y se eleva 3 s (ahí no recibe daño) mientras llena el suelo de vacío.',
  Vg: 'Fisura Astral. Cada 2.6 s jala hacia su centro a quien esté en su aro. Rompe las 3 de cada zona para que salga el subjefe.',
  Po: 'Raíz Podrida. Cura a los monstruos dentro de su aro rojo. Rómpelo primero.',
  Pc: 'Nido de Zumbadores. Suelta 2 zumbadores cada 6 s y la oleada no termina mientras siga en pie.',
  Xa: 'Bastión Carmesí y meteorito de sangre. Dispara de lejos y roba un poco de vida.',
  Xv: 'Claustro de Colmillos, Salón de las Cadenas, Catedral y meteorito de sangre. Muy rápido; su mordida deja la marca sangrienta, y a quien la lleva le roban más vida.',
  Xd: 'Foso de Azufre, Salón de las Cadenas y Catedral. Te marca de lejos para que los demás te roben más. Vuela.',
  Xn: 'Foso de Azufre, Salón de las Cadenas y Catedral. Lento, pero cada golpe suyo roba mucha vida.',
  Xg: 'Bastión Carmesí. Une con hilos a los enemigos cercanos: roban más vida y comparten la curación. Rómpelo primero.',
  Xt: 'Cripta del Diezmo y Catedral del Eclipse. Los enemigos dentro de su aro amarillo roban mucha más vida.',
  Xc: 'Claustro de Colmillos. Se abre cuando te acercas y salen vampiros. Si lo rompes de lejos, no sale nadie.',
  Xz: 'Lo sirve el Señor de la Sangre. Cura al jefe cada segundo hasta que lo rompes.',
  Xm: 'Hordas del Bastión Carmesí. La vida que roba no es para él: cura al enemigo más herido que tenga cerca.',
  Xb: 'Subjefe de la Cripta del Diezmo y de la Catedral. Su círculo drena a todos los que estén dentro; también llama acólitos.',
  Xq: 'Subjefe del Claustro de Colmillos y de la Catedral. Aparece en el círculo marcado, muerde muy fuerte y llama vampiros. Vuela.',
  Xh: 'Subjefe del Foso de Azufre. Fuego en fila y un golpe a su alrededor que roba más vida.',
  Xi: 'Subjefe del Salón de las Cadenas. Lanza jaulas: sal antes de que se cierren o usa el destello.',
  XS: 'Jefe del Bastión Carmesí. Drena en grupo, sirve cálices que lo curan y muerde con el doble de robo de vida; bajo media vida ataca más seguido.',
  PH: 'Jefe mayor de la Ciénaga Madre (Cuenca de Peste). A dos tercios y a un tercio de su vida le brotan más cabezas: escupe más abanicos de veneno a la vez.',
  GL: 'Jefe mayor de la Fosa del Leviatán (Glaciar Eco). Lanza una ola de hielo con un hueco: métete en él. Estar cerca te frena.',
  TA: 'Jefe mayor del Nido del Trueno (Cumbre de Tormenta). Se eleva, hace caer rayos y cae donde marca el suelo; bajo media vida sus rayos salen en cruz. Vuela.',
  VO: 'Jefe mayor del Corazón de la Nada (Grieta del Vacío). Su mirada barre el suelo como la aguja de un reloj: corre hacia el lado contrario. También jala y deja zonas de vacío. Vuela.',
  XP: 'Jefe mayor del Mausoleo del Primer Vampiro (Bastión Carmesí). Aparece en el círculo marcado, muerde y drena en grupo para curarse.',
  Fc: 'Valle Ceniza. Su bala te quema.',
  Fp: 'Cuenca de Peste. Su bala te envenena.',
  Fg: 'Glaciar Eco. Su bala te enfría y te hace más lento.',
  Ft: 'Cumbre de Tormenta. Su bala te quita energía.',
  Fv: 'Grieta del Vacío. Su bala rompe tu escudo.',
  Fs: 'Bastión Carmesí. Su bala te deja la marca sangrienta y se cura con lo que te quita.',
  Fa: 'Torre del Abismo. Su bala te quema.',
  Fd: 'Catacumba del Dragón. Su bala te quema.',
  Fb: 'Bastión de la Vigilia, donde también llegan los de todos los mundos. Le dispara de lejos a los héroes y a las estructuras. Su bala te quema.',
  Gc: 'Une a los enemigos cercanos como el Gólem de Sangre, golpea a su alrededor robando vida y llama acólitos.',
  Gb: 'Pisotón de fuego y brasas que caen sobre cada héroe.',
  Ge: 'Abanico de cristales que te enfría y golpe helado a su alrededor.',
  Gp: 'Escupe veneno en abanico y llama zumbadores.',
  Gt: 'Marca el suelo donde estás y aparece ahí; también lanza rayos sobre cada héroe. Vuela.',
  Gv: 'Anillos de proyectiles de daño verdadero y zonas de vacío. Vuela.',
};
const hordas = () => {
  const [a, b, c] = HORDAS.pasivas;
  return `<h4>Hordas</h4><p class="in">En todas las misiones salen enemigos débiles sin parar, cada vez más, hasta que cae el jefe. Cada ${HORDAS.grande.cada} segundos llega una horda grande de un solo tipo que rodea a un héroe. Dan un poco de experiencia, pero no oro, objetos ni robo de vida. Al derrotar ${a}, ${b} y ${c} por jugador, la horda suelta una pasiva ? para cada quien. No hay hordas en Enfrentamiento. En el Bastión de la Vigilia llegan con cada oleada, y la Torre del Abismo tiene su propio asedio.</p>`;
};
const pct = (v) => Math.round(v * 100);
const desdeDificil = (lista) => lista.slice(1).map(pct).join(' / ');
const sorpresas = () =>
  `<h4>Enemigos sorpresa</h4><p class="in">Desde Difícil, salen de repente en todas las misiones y en las oleadas del Bastión de la Vigilia, menos en la Torre del Abismo y en Enfrentamiento. Su daño es verdadero: la armadura y la resistencia mágica no lo bajan, pero un escudo sí lo absorbe. Las <b>bombas andantes</b> aparecen alrededor de cada héroe y corren a explotar: cada una quita ${desdeDificil(BOMBAS.dano)} % de tu vida máxima en Difícil, Experto y Diabólico. Derríbalas antes de que lleguen, atúrdelas o esquívalas con el destello. Los <b>gusanos del subsuelo</b> brotan bajo tus pies sin avisar, ${GUSANOS.brotes} veces seguidas: quitan ${desdeDificil(GUSANOS.golpe)} % al salir se quedan ${GUSANOS.dura} segundos y, mientras sigas en su círculo, te hacen más lento y te quitan ${desdeDificil(GUSANOS.porSegundo)} % por segundo. La tenacidad acorta esa lentitud al salir; derrotarlos o aturdirlos la detiene. No dan oro ni objetos.</p>`;
const francotiradores = () =>
  `<h4>Francotiradores</h4><p class="in">En cada mapa hay ${FRANCO.porMapa}, repartidos por las zonas; los que derrotas no vuelven. El que ya te vio no te pierde: te sigue y te dispara hasta que uno de los dos caiga. Te apuntan de lejos con un láser rojo durante ${FRANCO.apunta.join(' / ')} segundos, según la dificultad. Cuando el láser se pone claro ya no te sigue: hazte a un lado, cúbrete tras una roca o usa el destello. Si no lo ves, la flecha roja del borde dice dónde está. Después de disparar tarda en recargar: es el momento de ir por él. Aturdirlo le corta el disparo. No hay en Enfrentamiento. En el Bastión de la Vigilia llegan con las oleadas, se quedan lejos de las torres y, si no ven a nadie, le disparan a la base.</p>`;
const MINI_JEFES = WORLDS.flatMap((w) => w.maps || []).flatMap((m) => m.arena?.jefe || []);
const tarjeta = ([k, m]) =>
  `<div class="ei" style="--ic:${m.col}">${monImg(k) ? `<img src="${monImg(k)}" width="44" height="44" style="object-fit:contain">` : ''}<div><b>${m.n}</b>${m.boss ? ` <small style="display:inline;color:#ff3b5c">· ${m.guardian ? 'Enemigo especial' : MINI_JEFES.includes(k) ? 'Mini-jefe' : m.mayor ? 'Jefe mayor' : m.mundo && !m.logro ? 'Subjefe' : 'Jefe'}</small>` : ''}<small>Vida ${m.hp}${m.sorpresa ? ' · Daño verdadero' : m.dmg ? ` · Daño ${m.dmg} ${m.ty === 'm' ? 'mágico' : 'físico'}` : ' · No ataca'}${m.boss ? ` · ${pct(CRITICO.subjefe)} % crítico (${pct(CRITICO.jefe)} % como jefe final), parte de su daño es verdadero` : ''}</small><small>${W(DONDE[k] || '')}</small></div></div>`;
const robo = () =>
  `<h4>Robo de vida enemigo</h4><p class="in">Los enemigos del Bastión Carmesí se curan con parte de la vida que te quitan; el escudo no cuenta. Roban más cerca de un altar o de un gólem, durante un eclipse, si llevas la marca sangrienta y en dificultades altas. La Cota de Espinas Carmesí (${pct(EFECTO.cotaesp.freno)} %), el Yelmo del Penitente (${pct(EFECTO.yelmop.freno)} %), la Rodela de Obsidiana (${pct(EFECTO.rodelao.freno)} %) y el Sello de eclipse (${pct(SELLO.freno)} %) se suman para quitarles hasta ${pct(ROBO.tope)} % de ese robo.</p>`;
const meteoritos = () =>
  `<h4>Meteoritos</h4><p class="in">En cada partida hay ${pct(METEO.prob)} % de probabilidad de que caiga uno, y nunca más de uno. Cae donde haya más héroes juntos: sal del círculo antes de que llegue o pierdes ${METEO.dano
    .map(pct)
    .join(', ')
    .replace(
      /, (\d+)$/,
      ' o $1',
    )} % de tu vida, según la dificultad. Mientras la roca siga en pie, el suelo a su alrededor quita ${pct(METEO.quema)} % de vida por segundo (la mitad a los héroes cuerpo a cuerpo). Al pegarle salen monstruos y, cuando se rompe, un enemigo especial. No da oro: deja a cada jugador una pasiva ? o un objeto. No caen en Enfrentamiento, en las arenas de oleadas ni tras los portales. En la Torre del Abismo son distintos: llueven meteoritos pequeños durante toda la subida, quitan ${ASEDIO.meteoritos.dano.map(pct).join(' / ')} % de tu vida según la dificultad, te dejan quemándote y no dan nada. En el Bastión de la Vigilia son persistentes: el enemigo especial sale al caer, y la roca sigue llamando enemigos cada ${PERSISTENTE.cada} segundos hasta que la rompes. Al romperla da una pasiva ? para cada quien, un objeto, o reparación y oro.</p><div class="eg">${METEORITOS.map((T) => `<div class="ei" style="--ic:${T.col}"><img src="${monImg(T.roca)}" width="44" height="44" style="object-fit:contain"><div><b>${T.n}</b><small>${T.d}</small></div></div>${tarjeta([T.guardian, MON[T.guardian]])}`).join('')}</div>`;
export const monstruos = () => {
  return `<p class="in">Todos los monstruos y dónde aparecen.</p><div class="eg">${Object.entries(MON)
    .filter(([, m]) => !m.meteo && !m.guardian)
    .map(tarjeta)
    .join(
      '',
    )}</div><p class="in" style="margin-top:10px">La vida y el daño suben con la dificultad y la zona. Un crítico de un jefe o subjefe pega ×${CRITICO.dano}, pero por ser crítico nunca pasa de ${pct(CRITICO.tope)} % de tu vida máxima.</p>${francotiradores()}${robo()}${hordas()}${sorpresas()}${meteoritos()}`;
};

const jefeDe = (m) => {
  if (m.pvp) return 'Todos contra todos';
  if (m.vigilia) {
    const suma = (k) => m.vigilia.oleadas.reduce((a, o) => a + o[k], 0),
      jefes = suma('jefes');
    return `${suma('subjefes')} subjefes${jefes ? ` y ${jefes} jefes` : ''} de todos los mundos`;
  }
  if (m.arena) return `Mini-jefe: ${MON[m.arena.jefe].n}`;
  return `Jefe: ${m.boss ? MON[m.bt || 'J'].n : m.sub ? `${MON[subjefeDe(m, m.z - 1)].n} alfa` : 'Acechador gigante'}`;
};
const premioDe = (m) => {
  if (!m.oro) return '';
  const delJefe = MON[m.bt]?.mat;
  const material = m.mat
    ? `, y desde Difícil ${m.mat[1]} a ${m.mat[2]} ${MATERIALES[m.mat[0]].varios} (en Diabólico siempre ${m.mat[2]})`
    : m.bt !== 'Y'
      ? delJefe
        ? ` y ${MATS[delJefe[0]].n} para el herrero`
        : ''
      : ', pieles de hielo y, desde Difícil, piezas del set de Hielo';
  return `Al ganar: ${m.oro[0]} a ${m.oro[1]} de oro extra en Normal${material}.`;
};
const mapaHtml = (m, w, portal) =>
  `<div class="ei" style="--ic:${w.col}"><img class="mth" src="${mapThumb(m.lay, m.boss ? 1 : 0)}" alt=""><div><b>${m.n}</b><small>${LAYN[m.lay] || m.lay} · ${m.vigilia ? m.vigilia.oleadas.length + ' oleadas' : m.z === 1 ? '1 arena' : m.z + ' zonas'} · ${jefeDe(m)}</small>${[
    portal && `Desde Difícil, al ganar se abre el portal ${conA(portal.la)}.`,
    m.d && m.d + '.',
    premioDe(m),
  ]
    .filter(Boolean)
    .map((d) => `<small>${W(d)}</small>`)
    .join('')}</div></div>`;
const tesoroDe = (A) => {
  const M = MON[A.bt],
    mats = M.mat ? `${M.mat[1].slice(1).join(' / ')} de ${MATS[M.mat[0]].n} para el herrero` : '',
    T = A.tesoro;
  if (!T) return 'Escamas y piezas del set de Dragón.';
  const propio = T.objeto
    ? `un objeto propio de este mundo (${PROB_TESORO.slice(1).map(pct).join(' / ')} %)`
    : `${T.pieles.slice(1).join(' / ')} pieles de hielo y, a veces, una pieza del set de Hielo (${pct(T.hielo)} %)`;
  return `Para cada jugador, en Difícil, Experto y Diabólico: ${mats}, ${propio} y una piedra de dragón (${SUERTE_PIEDRA}).`;
};
const guaridaHtml = (A) =>
  A
    ? `<div class="ei" style="--ic:${A.col}"><img class="mth" src="${mapThumb(A.drag ? 'valle' : A.lay, 0, A.drag ? 1 : 0)}" alt=""><div><b>${A.n}</b><small>Mapa secreto · ${A.z} zonas · Jefe mayor: ${MON[A.bt].n}</small>${[
        'Entrada: portal junto a la nave al ganar el mapa anterior en Difícil o más. Entran todos juntos. Si caen dentro, el mapa anterior ya cuenta como ganado, pero se quedan con el 70 % del oro.',
        A.d && A.d + '.',
        tesoroDe(A),
      ]
        .filter(Boolean)
        .map((d) => `<small>${W(d)}</small>`)
        .join('')}</div></div>`
    : '';
export const mapas = () =>
  `<p class="in">Mundos y mapas. Ganar un mapa abre el siguiente, salvo en Enfrentamiento y el Bastión de la Vigilia, que están abiertos desde el inicio.</p>${WORLDS.map(
    (w, i) =>
      `<h4 style="color:${w.col}">${w.n}${w.soon ? ' · próximamente' : ''}</h4>${w.maps ? `<p class="in">${w.d}</p><div class="eg">${w.maps.map((m, k) => mapaHtml(m, w, guaridaTras(i, k))).join('')}${guaridaHtml(guaridaDe(i))}</div>` : ''}`,
  ).join('')}`;
