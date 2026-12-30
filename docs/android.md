# App de Android

La app es un proyecto aparte de Android Studio (`escuadron-android`): una pantalla de Compose con un WebView que abre el juego guardado dentro de la app. No carga la página web, así que se puede jugar solo sin internet; las salas usan el servidor de AWS.

## Llevar una versión nueva del juego a la app

```bash
npm ci
npm run build:android
rm -rf ../escuadron-android/app/src/main/assets/juego
cp -R dist/android ../escuadron-android/app/src/main/assets/juego
```

Después sube `versionCode` en `app/build.gradle.kts` y compila la app. Quien tenga una versión vieja de la app juega con las reglas viejas: si un cambio modifica lo que viaja por la sala, hay que publicar la app también.

## Lo que la app le da al juego

La app agrega `EscuadronAndroid` a la página:

| Función | Para qué | Quién la usa |
|---|---|---|
| `leer(clave)` | Texto guardado, o `null` | `datos/almacen.js` |
| `guardar(clave, texto)` | Guarda en la base de datos de la app (Room) | `datos/almacen.js` |
| `copiar(texto)` | Copia el código de la sala | `presentacion/comun/portapapeles.js` |

Lo que haya que recordar en el aparato se guarda siempre con `datos/almacen.js`, nunca con `localStorage` directo.

El botón «atrás» llega al juego como la tecla Escape. Quien la use para cerrar algo debe llamar a `preventDefault()`; si nadie lo hace, la app pregunta si quieres salir.
