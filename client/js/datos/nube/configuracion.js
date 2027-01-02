import { MODO } from '../conexion/configuracion.js';

// Proyecto de Firebase donde se guarda el progreso. Estos datos no son secretos: lo que protege cada progreso son
// las reglas de firebase/firestore.rules. Con `null` el juego no muestra «Mi cuenta». Ver docs/firebase.md.
const PROYECTO = {
  apiKey: 'AIzaSyCHVyjqTvyvtsuiNVmTRFNpe1gQkhMb27M',
  authDomain: 'escuadron5.firebaseapp.com',
  projectId: 'escuadron5',
  appId: '1:212838813374:web:2067ac8c6c334c18f258ef',
};

// Dentro de Claude no se puede conectar a Firebase, y en las apps Google exige entrar con código nativo.
export const FIREBASE = MODO === 'claude' || globalThis.EscuadronAndroid ? null : PROYECTO;
