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
  'sin-guardar': 'Tu progreso todavía no está guardado en la nube, así que no quitamos nada. Inténtalo otra vez en un momento.',
  'auth/invalid-credential': 'El correo o la contraseña no coinciden.',
  'auth/wrong-password': 'El correo o la contraseña no coinciden.',
  'auth/user-not-found': 'El correo o la contraseña no coinciden.',
  'auth/missing-password': 'Escribe tu contraseña.',
  'auth/invalid-email': 'Revisa el correo: no está bien escrito.',
  'auth/missing-email': 'Escribe tu correo.',
  'auth/email-already-in-use': 'Ese correo ya tiene cuenta. Entra con tu contraseña o con Google.',
  'auth/weak-password': 'Usa una contraseña de 6 caracteres o más.',
  'auth/password-does-not-meet-requirements': 'Usa una contraseña más larga o con letras y números.',
  'auth/too-many-requests': 'Fueron muchos intentos. Espera unos minutos y prueba otra vez.',
  'auth/operation-not-allowed': 'Entrar con correo todavía no está activado. Por ahora usa Google.',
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
    saliendo = false, // pregunta si el aparato es suyo
    modo = 'entrar', // entrar, crear u olvide
    aviso = '',
    ocupado = false,
    falla = '';

  async function intentar(f) {
    if (ocupado) return;
    ocupado = true;
    falla = aviso = '';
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
        conClave: s.conClave,
        borrando,
        saliendo,
        modo,
        aviso,
        ocupado,
        falla,
      };
    },
    abrir() {
      abierta = true;
      despues = borrando = saliendo = false;
      falla = aviso = '';
      modo = 'entrar';
      cuenta.conectarse();
    },
    cerrar() {
      if (cuenta.estado().choque) despues = true;
      abierta = borrando = saliendo = false;
    },
    entrar: () => intentar(cuenta.entrar),
    cambiarModo(m) {
      modo = m;
      falla = aviso = '';
    },
    enviar: (correo, clave) =>
      intentar(async () => {
        const c = correo.trim();
        if (modo === 'crear') {
          await cuenta.crearConCorreo(c, clave);
          aviso = `Cuenta creada. Te mandamos un mensaje a ${c} para confirmar que es tuyo; revisa también el correo no deseado.`;
        } else if (modo === 'entrar') await cuenta.entrarConCorreo(c, clave);
        else {
          await cuenta.recuperarClave(c);
          modo = 'entrar';
          aviso = `Si ${c} tiene cuenta, te llegará un enlace para cambiar la contraseña. Revisa también el correo no deseado.`;
        }
      }),
    preguntarSalir(si) {
      saliendo = si;
      falla = aviso = '';
    },
    // `dejar`: si el progreso se queda en este aparato.
    salir: (dejar) =>
      intentar(async () => {
        await (dejar ? cuenta.salir() : cuenta.salirSinDejarNada());
        saliendo = false;
        modo = 'entrar';
        aviso = dejar
          ? 'Saliste. Tu progreso sigue también en este dispositivo.'
          : 'Saliste y quitamos tu progreso de este dispositivo.';
      }),
    elegir: (cual) => intentar(() => cuenta.elegir(cual)),
    recuperar: () => cuenta.recuperar(),
    preguntarBorrar(si) {
      borrando = si;
      falla = aviso = '';
    },
    borrar: (clave) =>
      intentar(async () => {
        await cuenta.borrar(clave);
        borrando = false;
      }),
    // Al volver al menú se pregunta otra vez, y se revisa si hay algo nuevo de otro aparato.
    volverAlMenu() {
      despues = false;
      if (cuenta.estado().fase === 'dentro') cuenta.sincronizar();
    },
  };
}
