import { CATALOGO, decidir, resumirProgreso } from '../../dominio/perfil/sincronia.js';
import { defProf, normProf } from '../../dominio/perfil/perfil.js';
import { OtraRevision } from './firebase.js';

const HUELLA = 'escuadron5.nube',
  RESPALDO = 'escuadron5.respaldo',
  PREVIO = 'escuadron5.respaldo-previo', // '1' si la copia es lo que ya había en este aparato antes de entrar
  APARATO = 'escuadron5.aparato',
  ESPERA = 4000; // junta varios cambios seguidos en un solo guardado

export class SinGuardar extends Error {
  code = 'sin-guardar';
}

// La cuenta del jugador: entrar, salir y mantener igual el progreso de este aparato y el de la nube.
//   conectar()       da el servicio (firebase.js)
//   almacen          leer(clave) y guardar(clave, texto) de este aparato
//   perfil           leer() y poner(p)
//   puedeReemplazar  dice si se puede cambiar el progreso ahora (a media misión, no)
export function crearCuenta({ conectar, almacen, perfil, puedeReemplazar, alCambiar, espera = ESPERA }) {
  const leerJson = (clave) => {
    try {
      return JSON.parse(almacen.leer(clave));
    } catch {
      return null;
    }
  };
  let servicio = null,
    conectando = null,
    sesion = null,
    huella = leerJson(HUELLA),
    choque = null, // { nube } mientras el jugador no elige
    fase = 'apagada', // apagada, cargando, fuera, dentro, falla
    guardado = 'pendiente', // pendiente, guardando, listo, sin-conexion, actualizar
    cambios = 0,
    reloj = 0,
    fila = Promise.resolve();

  const poner = (cambio) => {
    if ('fase' in cambio) fase = cambio.fase;
    if ('guardado' in cambio) guardado = cambio.guardado;
    alCambiar();
  };
  const marcar = (h) => almacen.guardar(HUELLA, JSON.stringify((huella = h)));
  function respaldar(p, previo) {
    almacen.guardar(RESPALDO, p ? JSON.stringify(p) : '');
    almacen.guardar(PREVIO, previo ? '1' : '');
  }
  function aparato() {
    let id = almacen.leer(APARATO);
    if (!id) almacen.guardar(APARATO, (id = Math.random().toString(36).slice(2, 14)));
    return id;
  }

  async function subir(uid, rev) {
    const alEmpezar = cambios;
    const datos = { perfil: JSON.stringify(perfil.leer()), catalogo: CATALOGO, aparato: aparato() };
    const nueva = await servicio.guardar(uid, datos, rev);
    if (sesion?.uid !== uid) return;
    const sucio = cambios !== alEmpezar;
    marcar({ uid, rev: nueva, sucio, dentro: true });
    poner({ guardado: sucio ? 'pendiente' : 'listo' });
    if (sucio) programar();
  }
  function bajar(uid, nube) {
    if (!puedeReemplazar()) return poner({ guardado: 'pendiente' });
    perfil.poner(JSON.parse(nube.perfil));
    marcar({ uid, rev: nube.rev, sucio: false, dentro: true });
    poner({ guardado: 'listo' });
  }
  async function revisar() {
    const uid = sesion?.uid;
    if (!uid || choque) return;
    poner({ guardado: 'guardando' });
    const nube = await servicio.leer(uid);
    if (sesion?.uid !== uid) return;
    const que = decidir({ uid, aparato: aparato(), local: perfil.leer(), nube, huella });
    if (que === 'subir') return subir(uid, nube?.rev ?? 0);
    if (que === 'bajar') return bajar(uid, nube);
    if (que === 'elegir') choque = { nube };
    poner({ guardado: que === 'nada' ? 'listo' : que === 'actualizar' ? 'actualizar' : 'pendiente' });
  }
  // De uno en uno, para que dos guardados de este aparato no choquen entre sí.
  function sincronizar() {
    clearTimeout(reloj);
    reloj = 0;
    fila = fila.then(revisar).catch((e) => {
      poner({ guardado: 'sin-conexion' });
      if (e instanceof OtraRevision) programar(); // otro aparato guardó en ese momento: se vuelve a mirar
    });
    return fila;
  }
  function programar() {
    if (!reloj) reloj = setTimeout(sincronizar, espera);
  }
  function conectarse() {
    if (fase === 'falla') conectando = null;
    return (conectando ??= (async () => {
      poner({ fase: 'cargando' });
      try {
        servicio = await conectar();
      } catch {
        return poner({ fase: 'falla' });
      }
      servicio.alCambiarSesion((s) => {
        sesion = s;
        choque = null;
        if (!s && huella?.dentro) marcar({ ...huella, dentro: false });
        poner({ fase: s ? 'dentro' : 'fuera', guardado: 'pendiente' });
        if (s) sincronizar();
      });
    })());
  }

  return {
    estado: () => ({
      fase,
      guardado,
      correo: sesion?.correo ?? '',
      conClave: !!sesion?.conClave,
      respaldo: !!almacen.leer(RESPALDO),
      choque: choque && {
        aqui: resumirProgreso(perfil.leer()),
        nube: choque.nube && { ...resumirProgreso(normProf(JSON.parse(choque.nube.perfil))), cuando: choque.nube.cuando },
      },
    }),
    // Al abrir el juego solo se conecta quien ya había entrado en este aparato.
    iniciar: () => (huella?.dentro ? conectarse() : undefined),
    conectarse,
    sincronizar,
    entrar: () => servicio.entrar(),
    entrarConCorreo: (correo, clave) => servicio.entrarConCorreo(correo, clave),
    crearConCorreo: (correo, clave) => servicio.crearConCorreo(correo, clave),
    recuperarClave: (correo) => servicio.recuperarClave(correo),
    // Cada vez que el juego guarda el perfil.
    tocar() {
      cambios++;
      if (huella && !huella.sucio) marcar({ ...huella, sucio: true });
      if (!sesion || choque) return;
      guardado = 'pendiente';
      programar();
    },
    hayCambios: () => !!sesion && !choque && !!huella?.sucio,
    // `cual`: 'aqui' o 'nube'. El otro queda como copia en este aparato.
    elegir(cual) {
      const { nube } = choque,
        uid = sesion.uid,
        rev = nube?.rev ?? 0;
      choque = null;
      if (cual === 'nube') {
        respaldar(perfil.leer(), huella?.uid !== uid);
        perfil.poner(nube ? JSON.parse(nube.perfil) : defProf());
      } else if (nube) respaldar(JSON.parse(nube.perfil), false);
      marcar({ uid, rev, sucio: cual === 'aqui' || !nube, dentro: true });
      return sincronizar();
    },
    // Cambia el progreso por la copia; el de ahora pasa a ser la copia.
    recuperar() {
      const copia = leerJson(RESPALDO);
      if (!copia) return;
      respaldar(perfil.leer(), false);
      perfil.poner(copia);
      this.tocar();
      poner({});
    },
    // El progreso se queda en este aparato.
    async salir() {
      if (this.hayCambios()) await sincronizar();
      await servicio.salir();
    },
    // Para un aparato ajeno: sale sin dejar el progreso y devuelve el que ya había aquí. Antes se asegura de que
    // todo esté en la nube; si no lo está, no quita nada y falla.
    async salirSinDejarNada() {
      await sincronizar();
      if (choque || guardado !== 'listo' || huella?.sucio) throw new SinGuardar();
      const previo = almacen.leer(PREVIO) ? leerJson(RESPALDO) : null;
      await servicio.salir();
      marcar(null);
      respaldar(null, false);
      perfil.poner(previo ?? defProf());
      poner({});
    },
    async borrar(clave) {
      clearTimeout(reloj);
      reloj = 0;
      await fila;
      const antes = sesion;
      sesion = null; // que nada vuelva a subirse mientras se borra
      try {
        await servicio.borrarCuenta(clave);
      } catch (e) {
        sesion = antes;
        throw e;
      }
      marcar(null);
      poner({ fase: 'fuera' });
    },
  };
}
