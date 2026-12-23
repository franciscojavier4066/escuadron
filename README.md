# Escuadrón 5

Juego cooperativo en línea para hasta 5 jugadores, en el navegador. Pixel art, controles estilo MOBA, 10 héroes, mundos con jefes, objetos, sets, runas, logros y música.

## Cómo está hecho

- `client/index.html`: el juego completo (HTML, CSS y JavaScript en un solo archivo).
- `client/net.js`: la conexión en línea. Habla por WebSocket con el servidor.
- `server/server.js`: servidor Node.js. Sirve el juego y reparte la información de cada sala.
- El perfil de cada jugador (oro, objetos, logros) se guarda en su navegador.

Las salas funcionan con código: un jugador pulsa «Crear sala», comparte el código de 5 caracteres y los demás lo escriben en «Unirse». El anfitrión simula la partida y los demás reciben el estado por el servidor. Nadie necesita cuenta.

## Probarlo en tu computadora

```bash
npm install
npm start
```

Abre http://localhost:8080 en dos ventanas para probar el multijugador.

## Ramas

- `main`: versión estable.
- `develop`: versión de prueba. Los cambios nuevos entran aquí primero.

## Jugar desde GitHub Pages (sin servidor)

Cada cambio en `develop` se publica solo en https://franciscojavier4066.github.io/escuadron/.
En GitHub Pages no hay servidor propio, así que los jugadores se conectan entre sí (WebRTC con PeerJS): quien crea la sala reparte la información a los demás. Si quien creó la sala se va, la sala se cierra.

Para activarlo una sola vez: en el repositorio, **Settings → Pages → Source: GitHub Actions**.

## Publicarlo en AWS (con servidor)

Ver [docs/aws.md](docs/aws.md).
