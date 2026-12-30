import { ENER } from '../../../dominio/heroes/energia.js';
import { KITS, TECLAS } from '../../../dominio/heroes/kits/index.js';
import { CLS, CLS_IDS, ROLES, ROLE_IDS } from '../../../dominio/heroes/heroes.js';
import { abDmgTxt, costTxt } from '../../textos.js';

const NOMBRE_VACIO = 'Piloto';
const QUE_HACE = {
  luchador: 'Pega de cerca',
  tanque: 'Aguanta golpes',
  soporte: 'Cura al equipo',
  tirador: 'Dispara de lejos',
  mago: 'Magia en grupo',
};

// Las cuatro habilidades de un héroe, tal como las cuentan el selector y la Enciclopedia.
export const fichasDeHabilidades = (heroe) =>
  TECLAS.map((k) => {
    const { n, cd, d } = KITS[heroe][k];
    return {
      heroe,
      k,
      tecla: k.toUpperCase(),
      definitiva: k === 'r',
      titulo: n,
      nota: [`${cd} s`, costTxt(heroe, k), k === 'r' && 'desde nivel 6'].filter(Boolean).join(' · '),
      texto: d,
      dano: abDmgTxt(heroe, k),
    };
  });

export function crearHeroeVM({ leer, guardar }) {
  function elegir(id) {
    if (!ROLES[id]) return;
    leer().role = id;
    guardar();
  }
  return {
    estado() {
      const { role, name } = leer(),
        rol = CLS(role),
        R = ROLES[role],
        [energia, , porSegundo] = ENER[role].e;
      return {
        nombre: name,
        roles: CLS_IDS.map((id) => ({
          id,
          n: ROLES[id].n,
          d: QUE_HACE[id],
          elegido: id === rol,
          figura: id === rol ? role : id,
        })),
        heroes: ROLE_IDS.filter((id) => CLS(id) === rol).map((id) => ({
          id,
          n: ROLES[id].hn,
          pasiva: ROLES[id].pas,
          elegido: id === role,
        })),
        pasiva: R.pas,
        basico: `${R.melee ? 'Golpe cuerpo a cuerpo en cono' : 'Disparo a distancia'} · ${Math.round(R.hp)} vida · ${R.ar} armadura · ${R.mr} res. mágica · ${energia ? `${energia} energía, +${porSegundo} por segundo` : 'no usa energía'}`,
        habilidades: fichasDeHabilidades(role),
      };
    },
    elegirHeroe: elegir,
    elegirRol(id) {
      if (CLS(leer().role) !== id) elegir(id);
    },
    escribirNombre(texto) {
      leer().name = texto.slice(0, 16);
    },
    confirmarNombre() {
      const p = leer();
      p.name = p.name.trim() || NOMBRE_VACIO;
      guardar();
    },
  };
}
