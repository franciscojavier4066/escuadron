import { MODO } from '../conexion/configuracion.js';

// Proyecto de Firebase donde se guarda el progreso. Estos datos no son secretos: lo que protege cada progreso son
// las reglas de firebase/firestore.rules. Con `null` el juego no muestra «Mi cuenta». Ver docs/firebase.md.
const PROYECTO = null;

// Dentro de Claude no se puede conectar a Firebase, y en las apps Google exige entrar con código nativo.
export const FIREBASE = MODO === 'claude' || globalThis.EscuadronAndroid ? null : PROYECTO;
