# App de iPhone y iPad

La app es un proyecto aparte de Xcode (`escuadron-ios/Escuadron5`): una pantalla de SwiftUI con un WKWebView que abre el juego guardado dentro de la app. Funciona desde iOS 17. En iPhone es solo horizontal; en iPad gira a todos lados, porque iPadOS ya no deja fijar la posición.

## Llevar una versión nueva del juego a la app

Usa los mismos archivos que la app de Android:

```bash
npm ci
npm run build:android
rm -rf ../escuadron-ios/Escuadron5/Escuadron5/Resources/juego
cp -R dist/android ../escuadron-ios/Escuadron5/Escuadron5/Resources/juego
```

Después sube **Build** en Xcode (target Escuadron5, General) y compila. Si un cambio modifica lo que viaja por la sala, hay que publicar las dos apps también.

## Lo que la app le da al juego

El mismo `EscuadronAndroid` que en Android, con `leer`, `guardar` y `copiar` ([docs/android.md](android.md)). El nombre se queda igual para que el juego no distinga entre las dos apps.

En iPhone la página no puede esperar una respuesta de la app. Por eso, al abrir, la app le entrega una copia de todo lo guardado: `leer` usa esa copia, y `guardar` la cambia y avisa a la app, que lo escribe con SwiftData.

No hay botón «atrás»: todo lo que se abre en el juego necesita su propio botón para cerrar.
