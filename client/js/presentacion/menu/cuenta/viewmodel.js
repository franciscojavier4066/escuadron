const GUARDADO = {
  listo: '✓ Tu progreso está guardado en tu cuenta.',
  guardando: 'Guardando…',
  pendiente: 'Guardando…',
  'sin-conexion': 'No pudimos llegar a tu cuenta. Tu progreso sigue en este dispositivo y se subirá cuando vuelva la conexión.',
  actualizar: 'Tu cuenta tiene progreso de una versión más nueva del juego. Recarga la página para actualizarlo.',
};
// Lo que responde Google al entrar o al borrar la cuenta.
const CERRO = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'];
const FALLAS = {
  'auth/popup-blocked':
    'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes de esta página e inténtalo otra vez.',
  'auth/network-request-failed': 'No hay conexión. Inténtalo otra vez en un momento.',
  'auth/unauthorized-domain': 'Esta página todavía no está autorizada para entrar con Google.',
  'auth/user-mismatch': 'Elegiste otra cuenta. Para borrar esta, confirma con la misma.',
};
const textoDeFalla = (e) =>
  CERRO.includes(e?.code) ? '' : (FALLAS[e?.code] ?? 'No se pudo. Revisa tu conexión e inténtalo otra vez.');

const datos = (p) => [
  ['Nivel', p.nivel],
  ['Oro', p.oro],
  ['Objetos', p.objetos],
  ['Misiones', p.misiones],
];

// `cuenta`: la de datos/nube. Si hay dos progresos distintos, `elegir` trae los dos y nada se guarda hasta escoger.
export function crearCuentaVM(cuenta) {
  let abierta = false,
    despues = false, // dejó la elección para más tarde
    borrando = false,
    ocupado = false,
    falla = '';

  async function intentar(f) {
    if (ocupado) return;
    ocupado = true;
    falla = '';
    try {
      await f();
    } catch (e) {
      falla = textoDeFalla(e);
    }
    ocupado = false;
  }

  return {
    estado() {
      const s = cuenta.estado();
      const elegir = s.choque && {
        aqui: { nombre: s.choque.aqui.nombre, datos: datos(s.choque.aqui) },
        nube: s.choque.nube
          ? {
              nombre: s.choque.nube.nombre,
              datos: datos(s.choque.nube),
              cuando: new Date(s.choque.nube.cuando).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }),
            }
          : null,
      };
      return {
        fase: s.fase,
        correo: s.correo,
        texto: GUARDADO[s.guardado],
        boton: s.fase === 'dentro' ? (s.choque ? '☁ Elige tu progreso' : '☁ Mi cuenta') : '☁ Guardar en la nube',
        elegir,
        visible: abierta || (!!elegir && !despues),
        copia: s.respaldo && s.fase === 'dentro' && !elegir,
        borrando,
        ocupado,
        falla,
      };
    },
    abrir() {
      abierta = true;
      despues = borrando = false;
      falla = '';
      cuenta.conectarse();
    },
    cerrar() {
      if (cuenta.estado().choque) despues = true;
      abierta = borrando = false;
    },
    entrar: () => intentar(cuenta.entrar),
    salir: () => intentar(() => cuenta.salir()),
    elegir: (cual) => intentar(() => cuenta.elegir(cual)),
    recuperar: () => cuenta.recuperar(),
    preguntarBorrar(si) {
      borrando = si;
      falla = '';
    },
    borrar: () =>
      intentar(async () => {
        await cuenta.borrar();
        borrando = false;
      }),
    // Al volver al menú se pregunta otra vez, y se revisa si hay algo nuevo de otro aparato.
    volverAlMenu() {
      despues = false;
      if (cuenta.estado().fase === 'dentro') cuenta.sincronizar();
    },
  };
}
