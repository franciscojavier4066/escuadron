# Guardar el progreso con Firebase

«Mi cuenta» guarda el perfil en la nube para seguir jugando en otra computadora o teléfono. Es opcional: sin cuenta, el progreso se queda en el aparato. Las salas no usan Firebase; siguen en el servidor de AWS.

## Cómo se enciende

1. En la [consola de Firebase](https://console.firebase.google.com) crea el proyecto con el plan gratis (Spark).
2. **Authentication → Sign-in method:** activa Google y **Correo electrónico/contraseña** (sin el enlace por correo).
3. **Authentication → Settings → Authorized domains:** agrega `franciscojavier4066.github.io` y `100-61-95-2.sslip.io`.
4. **Firestore Database:** crea la base en modo producción. En **Reglas**, pega `firebase/firestore.rules` y publícalas.
5. **Configuración del proyecto → Tus apps:** agrega una app web y copia su `firebaseConfig` en `PROYECTO`, en `client/js/datos/nube/configuracion.js`. No es secreto: lo que protege los datos son las reglas.

Ya está encendido con el proyecto `escuadron5` (2 ene 2027). Con `PROYECTO` en `null`, el botón no se muestra y nada se conecta a Firebase.

## Qué se guarda

Un documento por jugador en `jugadores/{uid}`:

| Campo | Qué es |
|---|---|
| `perfil` | El mismo texto JSON que guarda el aparato |
| `rev` | Sube de uno en uno. Las reglas rechazan guardar desde una revisión atrasada |
| `aparato` | Quién guardó por última vez (un código al azar, sin datos de la persona) |
| `catalogo` | Cuánto contenido conoce esa versión del juego. Una versión más vieja no lo baja ni lo pisa |
| `cuando` | Fecha del servidor |

El nombre y el correo de Google no se guardan en Firestore; Firebase Authentication sí los conserva.

## Cuando hay dos progresos

Las reglas están en `dominio/perfil/sincronia.js`. Si solo cambió uno, gana ese. Si cambiaron los dos, el juego pregunta y guarda una copia del otro en el aparato. A media misión nunca se cambia el progreso.

## En un aparato ajeno

Al salir, el juego pregunta si el aparato es tuyo. Con «No es mío» comprueba que todo esté en la nube, quita el progreso y devuelve el que ya había ahí. Si algo falta por subir, no quita nada y lo dice.

## Dónde no funciona

- **En Claude:** la página no puede conectarse a otros servidores. Sigue usando el guardado de Claude.
- **En las apps:** Google no permite entrar desde un WebView. Falta hacerlo con código nativo; en iPhone, Apple pide además otra forma de entrar (por ejemplo, Iniciar con Apple).
