# Escuadrón 5

Juego cooperativo en línea para hasta 5 jugadores, en el navegador. Pixel art, controles estilo MOBA, 10 héroes, mundos con jefes, objetos, sets, runas, logros y música.

## Cómo está hecho

El código sigue Clean Architecture: las dependencias van solo hacia adentro. Las reglas completas y dónde va cada cosa están en [docs/arquitectura.md](docs/arquitectura.md).

- `client/index.html` y `client/estilos/`: la página y su apariencia.
- `client/js/dominio/`: reglas de la partida y datos del juego. No conoce la red, el guardado ni la pantalla.
- `client/js/datos/`: perfil, sala y conexión (Claude, WebSocket o PeerJS).
- `client/js/presentacion/`: menús, barra de partida, controles, dibujo y sonido.
- `client/js/principal.js`: une las tres capas y arranca el juego.
- `server/server.js`: servidor Node.js. Sirve el juego y reparte la información de cada sala.
- El perfil de cada jugador (oro, objetos, logros) se guarda en su navegador.

Las salas funcionan con código: un jugador pulsa «Crear sala», comparte el código de 5 caracteres y los demás lo escriben en «Unirse». El anfitrión simula la partida y los demás reciben el estado por el servidor. Nadie necesita cuenta.

## Probarlo en tu computadora

```bash
npm install
npm start
```

Abre http://localhost:8080 en dos ventanas para probar el multijugador. No hace falta construir nada para probar cambios: basta con recargar.

| Comando | Para qué |
|---|---|
| `npm test` | Pruebas de daño, niveles, botín y partidas completas |
| `npm run check` | Revisa que cada archivo respete su capa |
| `npm run build` | Crea `dist/web/` (GitHub Pages y servidor) y `dist/claude/index.html` (artefacto de Claude, un solo archivo) |
| `npm run build:android` | Además crea `dist/android/`, el juego para las apps de Android ([docs/android.md](docs/android.md)) y iPhone ([docs/ios.md](docs/ios.md)) |
| `npm run format` | Da formato al código |

## Ramas

- `main`: versión estable.
- `develop`: versión de prueba. Los cambios nuevos entran aquí primero.

## Jugar desde GitHub Pages

Cada cambio en `develop` se publica solo en https://franciscojavier4066.github.io/escuadron/.
Las salas pasan por el servidor del juego en AWS (dirección `E5_SERVIDOR` en `.github/workflows/pages.yml`, ver [docs/aws.md](docs/aws.md)). Sin esa dirección, los jugadores se conectan entre sí (WebRTC con PeerJS): quien crea la sala reparte la información a los demás. Ese modo no funciona entre algunas redes, por ejemplo con módems que no permiten conexiones directas.

Para activarlo una sola vez: en el repositorio, **Settings → Pages → Source: GitHub Actions**.

## Servidor en AWS y publicación automática

Ver [docs/aws.md](docs/aws.md).
