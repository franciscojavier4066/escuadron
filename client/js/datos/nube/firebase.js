// Lo único del juego que conoce Firebase. Se descarga solo si alguien abre «Mi cuenta» o ya había entrado.
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
const traer = (modulo) => import(SDK + modulo);

export class OtraRevision extends Error {}

export async function conectarFirebase(configuracion) {
  const [{ initializeApp }, A, F] = await Promise.all(
    ['firebase-app.js', 'firebase-auth.js', 'firebase-firestore-lite.js'].map(traer),
  );
  const app = initializeApp(configuracion),
    auth = A.getAuth(app),
    db = F.getFirestore(app);
  auth.languageCode = 'es';
  const google = new A.GoogleAuthProvider();
  google.setCustomParameters({ prompt: 'select_account' });
  const ficha = (uid) => F.doc(db, 'jugadores', uid);

  // Quien solo tiene correo y contraseña confirma con ella; los demás, con Google.
  const conClave = (u) => !u.providerData.some((p) => p.providerId === 'google.com');

  return {
    alCambiarSesion: (f) =>
      A.onAuthStateChanged(auth, (u) => f(u && { uid: u.uid, correo: u.email || u.displayName || '', conClave: conClave(u) })),
    entrar: () => A.signInWithPopup(auth, google),
    entrarConCorreo: (correo, clave) => A.signInWithEmailAndPassword(auth, correo, clave),
    async crearConCorreo(correo, clave) {
      const { user } = await A.createUserWithEmailAndPassword(auth, correo, clave);
      A.sendEmailVerification(user).catch(() => {}); // si el aviso no sale, la cuenta ya quedó
    },
    recuperarClave: (correo) => A.sendPasswordResetEmail(auth, correo),
    salir: () => A.signOut(auth),
    async leer(uid) {
      const s = await F.getDoc(ficha(uid));
      if (!s.exists()) return null;
      const d = s.data();
      return { ...d, cuando: d.cuando?.toMillis?.() ?? 0 };
    },
    // Guarda solo si nadie más guardó desde la revisión `rev` (0: aún no había nada). Devuelve la nueva.
    guardar: (uid, datos, rev) =>
      F.runTransaction(db, async (t) => {
        const s = await t.get(ficha(uid));
        if ((s.exists() ? s.data().rev : 0) !== rev) throw new OtraRevision();
        t.set(ficha(uid), { ...datos, rev: rev + 1, cuando: F.serverTimestamp() });
        return rev + 1;
      }),
    // Firebase pide confirmar quién es antes de borrar la cuenta.
    async borrarCuenta(clave) {
      const u = auth.currentUser;
      if (conClave(u)) await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, clave));
      else await A.reauthenticateWithPopup(u, google);
      await F.deleteDoc(ficha(u.uid));
      await A.deleteUser(u);
    },
  };
}
