import {
  HAMBRE,
  MASCOTAS,
  NIVEL_MASCOTA,
  costoDeNivel,
  lugarDelHuevo,
  mascotaDe,
  probAstucia,
  textoBonoMascota,
} from '../../../dominio/mascotas/catalogo.js';
import { DIF } from '../../../dominio/mundos/dificultad.js';
import { abrirHuevo, alimentar, alternarMascota, comprarAlimento, subirMascota } from '../../../dominio/perfil/mascotas.js';

const gemas = (n) => `${n} ${n === 1 ? 'gema' : 'gemas'}`;
const porciento = (v) => Math.round(v * 100) + ' %';

// Las mascotas de la sección Héroe: abrir huevos, elegir cuál va, alimentarla y subirla de nivel.
export function crearMascotasVM({ leer, guardar }) {
  function ficha(p, M) {
    const la = p.masc.tiene[M.mundo],
      base = { mundo: M.mundo, n: M.n, c: M.col, d: M.d };
    if (!la) {
      const huevo = p.masc.huevos.includes(M.mundo);
      return {
        ...base,
        estado: huevo ? 'huevo' : 'falta',
        bono: textoBonoMascota(M, 1),
        donde: huevo ? '¡Ya se mueve! Ábrelo.' : `Su huevo lo suelta el jefe de ${lugarDelHuevo(M)}, desde Difícil`,
      };
    }
    const costo = costoDeNivel(la.nv),
      faltan = costo
        ? [
            p.masc.gemas < costo.gemas ? gemas(costo.gemas - p.masc.gemas) : '',
            p.gold < costo.oro ? `${costo.oro - p.gold} de oro` : '',
          ].filter(Boolean)
        : [];
    return {
      ...base,
      estado: 'tiene',
      nivel: la.nv,
      niveles: Array.from({ length: NIVEL_MASCOTA }, (_, k) => k < la.nv),
      bono: textoBonoMascota(M, la.nv),
      siguiente: costo ? textoBonoMascota(M, la.nv + 1) : '',
      llena: la.com,
      conHambre: !la.com,
      misiones: Math.ceil(la.com / HAMBRE.gasta),
      vaContigo: p.masc.lleva === M.mundo,
      puedeComer: la.com < HAMBRE.llena && p.masc.alimento > 0,
      comer: la.com >= HAMBRE.llena ? 'Está llena' : p.masc.alimento ? 'Alimentar' : 'Sin alimento',
      subir: costo ? `Subir a ${la.nv + 1} · ${gemas(costo.gemas)} y ${costo.oro} oro` : 'Nivel máximo',
      puedeSubir: !!costo && !faltan.length,
      falta: faltan.length ? `Te faltan ${faltan.join(' y ')}` : '',
    };
  }
  // Hace un cambio del perfil y, si se pudo, lo guarda y devuelve el mensaje.
  const cambiar = (accion, mensaje) => {
    const p = leer(),
      r = accion(p);
    if (!r || r.ok === false) return '';
    guardar();
    return mensaje(p, r);
  };
  return {
    estado() {
      const p = leer();
      return {
        alimento: p.masc.alimento,
        gemas: p.masc.gemas,
        precio: HAMBRE.precio,
        puedeComprar: p.gold >= HAMBRE.precio,
        suerte: `Una gema de astucia sale al vencer al jefe de un mapa. Con tus ${p.lo.length} objetos puestos: ${DIF.map(
          (D, df) => [D.n, probAstucia(df, Math.min(p.lo.length, D.sl))],
        )
          .filter(([, v]) => v)
          .map(([n, v]) => `${n} ${porciento(v)}`)
          .join(', ')}. Con menos objetos, más suerte.`,
        fichas: MASCOTAS.map((M) => ficha(p, M)),
      };
    },
    abrir: (mundo) =>
      cambiar(
        (p) => abrirHuevo(p, mundo),
        (p, { acompana }) => `¡Nació tu ${mascotaDe(mundo).n}!${acompana ? ' Ya va contigo a la misión.' : ''}`,
      ),
    alternar: (mundo) =>
      cambiar(
        (p) => alternarMascota(p, mundo),
        (p) =>
          p.masc.lleva !== mundo
            ? `${mascotaDe(mundo).n} se queda en casa.`
            : p.masc.tiene[mundo].com
              ? `${mascotaDe(mundo).n} irá contigo a la misión.`
              : `${mascotaDe(mundo).n} tiene hambre: aliméntala para que vaya contigo.`,
      ),
    alimentar: (mundo) =>
      cambiar(
        (p) => alimentar(p, mundo),
        (p) => `${mascotaDe(mundo).n} comió: está al ${p.masc.tiene[mundo].com} %.`,
      ),
    subir: (mundo) =>
      cambiar(
        (p) => subirMascota(p, mundo),
        (p) => `${mascotaDe(mundo).n} subió a nivel ${p.masc.tiene[mundo].nv}.`,
      ),
    comprar: () => cambiar(comprarAlimento, (p) => `Compraste alimento: tienes ${p.masc.alimento}.`),
  };
}
