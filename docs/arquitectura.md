# Arquitectura de Escuadrón 5

## Regla principal

Las dependencias van solo hacia adentro: `presentacion` → `datos` → `dominio`. `npm run check` falla si un archivo la rompe o si el dominio usa algo del navegador.

| Capa | Qué contiene | Qué no puede usar |
|---|---|---|
| `dominio` | Héroes, objetos, monstruos, mundos, perfil y simulación de la partida | Red, guardado, DOM, Canvas |
| `datos` | Perfil guardado, sala y conexión | Pantallas |
| `presentacion` | Menús, HUD, controles, dibujo, efectos y sonido | (puede usar las otras dos) |

`principal.js` es el único archivo que conecta las capas entre sí.

## Cómo se hablan las capas

- **El dominio pide cosas de fuera por puertos** (`dominio/partida/puertos.js`): `leerJugador` y `publicar`. `principal.js` los conecta con la sala.
- **Los datos avisan** (`datos/avisos.js`) y la presentación decide qué pintar.
- **La conexión** (`datos/conexion/`) ofrece la misma sala en Claude, con WebSocket o con PeerJS.

## Un paso de la partida

`dominio/partida/simulacion.js` corre solo en la PC del anfitrión y llama a cada fase en orden: jugadores, revivir, nave, grupos, torre, cofres, pasivas, quemaduras, monstruos, proyectiles, áreas y botín.

## Dónde va cada cambio

| Quiero cambiar… | Archivo |
|---|---|
| Un héroe o sus habilidades | `dominio/heroes/` y `dominio/partida/habilidades.js` |
| Un objeto, set o precio | `dominio/objetos/` (su icono en `presentacion/graficos/objetos-iconos.js`) |
| Un monstruo o jefe | `dominio/mundos/monstruos.js`, `dominio/partida/jefes.js` (su figura en `presentacion/graficos/monstruos-sprites.js`) |
| Un mapa o la dificultad | `dominio/mundos/` |
| Cómo cruzan las rocas los monstruos | `dominio/partida/saltos.js` (quién vuela: `vuela` en `dominio/mundos/monstruos.js`) |
| Dónde queda lo que cae al suelo | `dominio/partida/suelo.js` |
| Daño, botín o pasivas del «?» | `dominio/partida/` (nombres y combinaciones en `pasivas-catalogo.js`) |
| El diccionario de combinaciones | `presentacion/hud/combinaciones/` (ya usa MVVM) y `dominio/perfil/combinaciones.js` |
| Un menú | `presentacion/menu/` |
| La barra, tienda o inventario en partida | `presentacion/hud/` |
| El tutorial | pasos en `dominio/entrenamiento/pasos.js`, textos y panel en `presentacion/tutorial/` |
| Efectos y escenario | `presentacion/efectos/` y `presentacion/dibujo/` |

## Variables compartidas

El estado que cambia vive en un solo archivo (`dominio/partida/estado.js`, `presentacion/partida/estado.js`, `datos/sala.js`). Los demás lo leen con `import` y, para reemplazarlo, usan su función `set…`.

## Pendiente

- **MVVM en menús, tienda, inventario y HUD.** Hoy cada pantalla todavía calcula y pinta en el mismo archivo, y `presentacion/menu/eventos.js` cambia el perfil directamente. Falta sacar esas acciones a ViewModels.
- Dividir los archivos más largos de dibujo (`mundo.js`, `crear.js`).
