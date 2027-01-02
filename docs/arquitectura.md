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

## MVVM en menús, tienda, inventario y HUD

Cada pantalla tiene su carpeta en `presentacion/menu/` o `presentacion/hud/`:

| Archivo | Qué hace | Qué no hace |
|---|---|---|
| `viewmodel.js` | Prepara el estado que se muestra y ofrece las acciones | Tocar el DOM. Recibe por parámetro cómo leer y guardar |
| `vista.js` | Pinta ese estado y convierte los clics en acciones | Calcular reglas ni cambiar el perfil |

- **Las reglas están en el dominio.** Comprar, equipar o forjar vive en `dominio/perfil/arsenal.js`; el ViewModel la llama, guarda y devuelve el mensaje.
- **Al guardar se repinta solo.** `menu/perfil.js` avisa a las vistas que se apuntaron con `alCambiarPerfil`.
- **Los clics** se atienden con `alPulsar` (`comun/clics.js`) según el `data-*` del botón.
- **`npm run check` lo vigila:** falla si un `viewmodel.js` usa el navegador, `datos` o una vista.
- **Se prueban sin navegador:** `pruebas/menu.test.mjs` y `pruebas/hud.test.mjs`.
- El bucle de la partida, los controles del héroe y el dibujo en Canvas no usan MVVM.

Para una pantalla nueva: crea la carpeta, escribe el ViewModel con su prueba, luego la vista, y llama a su `iniciar…` en `menu/menu.js` o en `principal.js`.

## Un paso de la partida

`dominio/partida/simulacion.js` corre solo en la PC del anfitrión y llama a cada fase en orden: jugadores, revivir, nave, grupos, hordas, sorpresas, francotiradores, tiempo, meteorito, torre y su asedio, cofres, reliquia, plantas, alimento, pasivas, quemaduras, monstruos, proyectiles, áreas y botín.

## Dónde va cada cambio

| Quiero cambiar… | Archivo |
|---|---|
| Los datos de un héroe | `dominio/heroes/heroes.js` (energía en `energia.js`) |
| Una habilidad: nombre, texto, números, costo o recarga | su kit en `dominio/heroes/kits/`. Lo que hace: `dominio/partida/habilidades/heroes/`; su icono: `presentacion/graficos/habilidades/`; lo que se ve al lanzarla: `presentacion/efectos/habilidades/`. Guía completa en [habilidades.md](habilidades.md) |
| Los hechizos de D y F: texto, números o uno nuevo | `dominio/hechizos/catalogo.js`; lo que hacen: `dominio/partida/hechizos.js`; precios y espacios: `dominio/perfil/hechizos.js`; icono: `presentacion/graficos/hechizos-iconos.js`; efecto: `presentacion/efectos/hechizos.js` |
| Dónde va cada panel de la partida | con ratón, `client/estilos/acomodo.css`; en el celular, `client/estilos/tactil.css` |
| El alcance del ataque básico y a quién pega el automático (cercanía, rumbo, invulnerables) | `dominio/heroes/basico.js` (cuándo pega solo: `presentacion/partida/automatico.js`) |
| Cómo se ve en el héroe lo que lleva puesto (menú, partida y compañeros) | qué piezas se ven: `dominio/objetos/aspecto.js`; una pieza: su archivo en `presentacion/graficos/heroe/equipo/`; el orden de las capas y las poses: `presentacion/graficos/heroe/componer.js`. Un objeto nuevo de un tipo visible necesita su dibujo ahí (lo exige `pruebas/aspecto.test.mjs`). Sale del equipo que ya viaja en la sala (`lo` y `lq`): no se envía nada más |
| Los rayos de lo que está en +7, +8 o +9 (piezas y piedras puestas) | desde qué nivel y con qué fuerza: `dominio/objetos/rayos.js`; cuántos salen, cuánto miden y de dónde: `presentacion/graficos/rayos/trazos.js`; colores y tira de cuadros: `rayos.js` de esa carpeta; movimiento en el menú y descarga al ponerse la pieza: `estilos/rayos.css`. Un tipo de pieza nuevo necesita su foco en `trazos.js` (lo exige `pruebas/rayos.test.mjs`). Salen de `lo`, `lq` y `lg`, que ya viajan en la sala |
| Colores, cabeza y arma propia de un héroe | `presentacion/graficos/heroe/figuras.js` |
| Un objeto o set | `dominio/objetos/` (su icono en `presentacion/graficos/objetos-iconos.js`) |
| Los precios: Tienda (según el nivel del objeto), reparar y oro por un objeto repetido | `dominio/objetos/precios.js` |
| Las piezas que hacen pareja con las armas de la Tienda (cada arma tiene una en cada tipo) | `dominio/objetos/parejas/`: qué arma va con qué en `familias.js`, piezas y números en `cuerpo.js` y `accesorios.js` (la descripción sale sola de los números). Colores, emblemas e iconos en `presentacion/graficos/parejas/`; el héroe las dibuja con esos mismos colores. Un arma nueva en la Tienda necesita su familia (lo exige `pruebas/parejas.test.mjs`) |
| Un objeto con efecto propio de Cuenca de Peste, Cumbre de Tormenta, Grieta del Vacío o Bastión Carmesí | `dominio/objetos/mundos-objetos.js` (estadísticas, textos y números), `dominio/partida/efectos-objetos.js` (lo que hace), `presentacion/efectos/objetos.js` (lo que se ve) y `presentacion/graficos/objetos-mundos-iconos.js` (icono) |
| Qué tan seguido cae un objeto propio del mundo | `PROPIO` en `dominio/partida/botin.js` |
| Lo que un objeto pesa o la tenacidad que da según su calidad | `dominio/objetos/peso.js` y `tenacidad.js`, unidos en `segun-calidad.js` (la lentitud a un jugador se pone siempre con `frenar()` de `dominio/partida/estados-alterados.js`) |
| La energía por segundo | la de cada héroe y la cuenta en `dominio/heroes/energia.js`; lo que dan los anillos y amuletos (`ren`) en `dominio/objetos/regeneracion.js`; lo que da cada punto de nivel en `dominio/heroes/puntos.js`; la explicación de la sección del nivel en `presentacion/menu/nivel/recuperar-energia.js` |
| La efectividad de los objetos (100 a 0 %) | cuándo avisa y cuánto dan en `dominio/objetos/efectividad.js`; cuánto se gasta cada tipo en `dominio/objetos/desgaste.js` (lo aplica `dominio/partida/desgaste.js`); guardar y reparar en `dominio/perfil/efectividad.js` (`dur` en el perfil). La barra y el número de las casillas: `presentacion/menu/equipo/efectividad.js`; los avisos en partida: `presentacion/hud/desgaste/` |
| Un monstruo o jefe | `dominio/mundos/monstruos.js`, `dominio/partida/jefes.js` (su figura en `presentacion/graficos/monstruos-sprites.js`) |
| La probabilidad y la fuerza de los críticos de jefes y subjefes | `dominio/mundos/criticos.js` (se aplica en `dmgPlayer`, de `dominio/partida/dano.js`). Todo ataque de un jefe debe decir quién lo lanza, con `de` o `por`, o no será crítico (lo exige `pruebas/criticos.test.mjs`) |
| A qué héroe ataca cada enemigo | `dominio/partida/objetivo.js` |
| El meteorito: probabilidad, daño, tipos y qué monstruos salen | `dominio/mundos/meteoritos.js` (fases en `dominio/partida/meteorito.js`, ataques en `meteorito-guardianes.js`, recompensa en `meteorito-botin.js`; se dibuja en `presentacion/dibujo/meteorito.js` y sus figuras en `presentacion/graficos/meteoritos-sprites.js`) |
| El asedio de la Torre: demonios menores y lluvia de meteoritos | valores en `dominio/mundos/asedio.js`, reglas en `dominio/partida/asedio.js`, figura en `presentacion/graficos/asedio-sprites.js` y explosión al caer en `presentacion/efectos/lluvia-meteoritos.js`. Un monstruo con `enjambre` viaja aparte (`en` en el resumen) y no da nada |
| Los sellos de la Torre (piso 5): dónde están, el altar y cuántos demonios persiguen a quien los lleva | valores en `dominio/mundos/sellos.js`, reglas en `dominio/partida/sellos.js`, dibujo en `presentacion/dibujo/sellos.js` y figuras en `presentacion/graficos/sellos-sprites.js` |
| Las hordas de las misiones: cuántos salen, cada cuánto, qué sale en cada mundo y cuándo sueltan un «?» | valores y tipos en `dominio/mundos/hordas.js`, reglas en `dominio/partida/hordas.js`, figuras en `presentacion/graficos/hordas-sprites.js`. Lo que comparten con el asedio está en `dominio/partida/enjambre.js`. Un tipo nuevo necesita `...HORDA` y `varios` en `monstruos.js`, su figura y su texto en la enciclopedia |
| Las bombas andantes y los gusanos del subsuelo: desde qué dificultad salen, cuántos, cada cuánto y qué parte de la vida quitan | valores en `dominio/mundos/sorpresas.js`, reglas en `dominio/partida/sorpresas/` (`sorpresas.js`: cuándo salen; `bombas.js` y `gusanos.js`: qué hacen; su daño es verdadero, con `herir.js`). Figuras en `presentacion/graficos/sorpresas-sprites.js`, círculos del suelo en `presentacion/dibujo/sorpresas.js` y explosión y brote en `presentacion/efectos/sorpresas.js`. Viajan con el enjambre (`en`) y salen donde hay hordas y en las oleadas del Bastión de la Vigilia |
| Los francotiradores: cuántos por mapa, cómo persiguen al héroe que ya vieron, cuánto apuntan, cuánto tardan en recargar y qué hace su bala en cada mundo | valores y variantes en `dominio/mundos/francotiradores.js` (vida, daño y nombre en `monstruos.js`, con `...FRANCOTIRADOR`), dónde se ponen y desde dónde siguen a un héroe en `dominio/mundos/puestos-de-tiro.js`, estados (`MOVE`, `AIM`, `FIRE`, `REPOSITION`) en `dominio/partida/francotirador.js`. Láser, rifle y flecha en `presentacion/dibujo/francotiradores.js` (el borde de la pantalla y los paneles que esquiva la flecha, en `orilla.js`), figuras en `presentacion/graficos/francos-sprites.js`, disparo en `presentacion/efectos/francotirador.js` y la alerta, con su espera, en `presentacion/hud/francotirador/` (MVVM). Un mundo nuevo necesita su variante |
| Las reliquias de exploración: cuál tiene cada mundo, su bono y su oro | valores en `dominio/mundos/reliquias.js` (el bono usa las mismas estadísticas que los objetos), dónde se esconden en `dominio/mundos/escondites.js`, recogerla y lo que viaja (`rq`) en `dominio/partida/reliquia.js`, colección (`reli` en el perfil) y premio en `dominio/perfil/reliquias.js`. Dibujo y pistas en `presentacion/dibujo/reliquia.js`, figuras en `presentacion/graficos/reliquias-sprites.js`, aviso en `presentacion/efectos/reliquia.js` y colección en `presentacion/menu/enciclopedia/reliquias.js`. Un mundo nuevo necesita su reliquia y su figura |
| El buscador de la Enciclopedia | `presentacion/menu/enciclopedia/buscador/`: reglas de qué coincide en `coincidencias.js`, orden y grupos en `buscar.js`, cómo se parte una sección en fichas en `fichas.js` y cómo se pintan en `resultados.js`. Lee el contenido ya armado de cada sección, así que una tarjeta o una sección nueva se encuentra sola. Una tarjeta que ya sale en otra sección lleva `data-repetida` y no se busca dos veces |
| Las mascotas: cuáles hay, su bono y su ataque, la suerte de los huevos y de las gemas de astucia, lo que cuesta subirlas y su hambre | valores en `dominio/mascotas/catalogo.js`, el alimento del mapa en `dominio/mundos/alimento.js`. En la partida, `dominio/partida/mascotas/`: `traer.js` (la que lleva cada quien, `msc` en la presencia), `ataque.js` (lo que hace cada golpe) y `botin.js` (huevos, gemas y alimento; viajan en `al` y al final de los datos del jugador). Perfil (`masc`): `dominio/perfil/mascotas.js`. Pantalla en `presentacion/menu/mascotas/` (MVVM), figuras en `presentacion/graficos/mascotas-sprites.js`, cómo sigue al héroe en `presentacion/partida/mascotas.js`, dibujo y golpes en `dibujo/mascotas.js` y `efectos/mascotas.js`. Un mundo nuevo con jefe necesita su mascota al final de `MASCOTAS` y su figura (lo exige `pruebas/mascotas.test.mjs`) |
| Las plantas de energía y de vida: cuánto dan, cuánto se tarda en tomarlas y cada cuánto crecen | valores y lugares en `dominio/mundos/plantas.js`, tomarlas y lo que viaja (`pe`) en `dominio/partida/plantas.js`, dibujo en `presentacion/dibujo/plantas.js`, figura en `presentacion/graficos/plantas-sprites.js` y aviso en `presentacion/efectos/plantas.js`. Un tipo nuevo se agrega en `PLANTAS` y al final de `TIPOS_DE_PLANTA`, con su figura y su aviso |
| El tiempo de las misiones y la furia final (subjefes, meteoritos y jefe enfurecido) | minutos y fuerza en `dominio/mundos/tiempo.js`, reglas en `dominio/partida/tiempo.js`, reloj en `presentacion/hud/reloj/` y avisos en `presentacion/efectos/furia.js`. Lo que sale en la furia lleva `furia` y no da nada. La lluvia de meteoritos la comparte con la Torre (`dominio/partida/lluvia.js`) |
| Qué se recorta cuando la partida no cabe en un envío | `datos/ajustar-envio.js` |
| Cómo se ve caminar a los compañeros cuando la conexión es irregular | `dominio/sala/trayectoria.js`: cada uno manda su posición con la hora (`tm`) y los demás la dibujan un poco después, sin tirones |
| Que la partida siga con la página oculta | `presentacion/latido.js` (reloj que no se detiene) y `loopDeFondo` en `presentacion/bucle.js`. Solo con amigos; jugando solo, la partida espera. Nada de la sala o de las reglas debe depender de `requestAnimationFrame` |
| Un mapa o la dificultad | `dominio/mundos/mundos.js`: cada mapa dice sus monstruos (`mon`, `horda`, `sub`, `bt`), sus peligros y su recompensa (`oro`, `mat`); sus rocas en `mapa.js` |
| Los peligros del terreno: hielo liso, viento, losas que se rompen, arena que se cierra, charcos tóxicos, nubes de esporas | valores en `dominio/mundos/terreno/` (cada mapa cambia los que quiera), qué hacen en `dominio/partida/terreno/`; el movimiento del héroe en `presentacion/partida/terreno.js` y su dibujo en `presentacion/dibujo/terreno.js` (la tormenta de una arena se pinta sin recortar el lienzo, con `fuera-del-circulo.js`, para que no se trabe en celulares) |
| Cómo pelean los enemigos de Glaciar Eco | `dominio/partida/glaciar/` (sus figuras en `presentacion/graficos/glaciar-sprites.js`) |
| Los jefes y subjefes de los mundos nuevos | una tabla de ataques por mundo (`dominio/partida/peste/jefes.js`, `tormenta/jefes.js`, `vacio/jefes.js`, `carmesi/jefes.js`) que une `partida/jefes-mundos.js`; los ataques compartidos con el meteorito están en `partida/ataques.js` |
| La Cuenca de Peste: brotes, colmenas, semilla que se defiende | mapas en `dominio/mundos/peste.js`, reglas en `dominio/partida/peste/`, dibujo en `presentacion/dibujo/peste.js` y figuras en `presentacion/graficos/peste-sprites.js` |
| La Cumbre de Tormenta: torres pararrayos, descargas de rayos, viento eléctrico | mapas en `dominio/mundos/tormenta.js`, ritmo y lugares en `dominio/mundos/terreno/` (`pararrayos.js`, `rayos.js`), reglas en `dominio/partida/tormenta/`, dibujo en `presentacion/dibujo/tormenta.js` |
| La Grieta del Vacío: grietas, fisuras que jalan, zonas de vacío, anillos de proyectiles | mapas en `dominio/mundos/vacio.js`, ritmo y lugares en `dominio/mundos/terreno/` (`grietas.js`, `fisuras.js`, `anillos.js`), reglas en `dominio/partida/vacio/`, dibujo en `presentacion/dibujo/vacio.js` |
| El Bastión Carmesí: altares, ataúdes, pozas, jaulas y eclipse | mapas en `dominio/mundos/carmesi.js`, ritmo y lugares en `dominio/mundos/terreno/` (`pozas.js`, `jaulas.js`, `eclipse.js`), reglas en `dominio/partida/carmesi/`, dibujo en `presentacion/dibujo/carmesi.js` |
| Las guaridas de los jefes mayores y el portal que lleva a cada una (último mapa de cada mundo, desde Difícil) | mapa, jefe, grupos, horda, peligros y tesoro de cada guarida en `dominio/mundos/guaridas.js` (una por mundo; un mundo sin entrada no tiene portal). Reglas en `dominio/partida/guaridas/`: `portal.js` (cuándo se abre y dónde), `jefes.js` (ataques de cada jefe mayor), `ataques.js` (cruz, ola y barrido) y `botin.js`; probabilidades en `dominio/objetos/tesoro.js`. Dibujo en `presentacion/dibujo/portal.js` y figuras en `presentacion/graficos/guaridas-sprites.js`. El resumen lleva `cat: 1` dentro de una guarida; cuál es se saca del mundo (`wd`) |
| El Bastión de la Vigilia: oleadas, campamento, torres y meteoritos persistentes | cada mapa y sus oleadas (segundos, nivel, flancos, cuántos subjefes, jefes, meteoritos y francotiradores) en `dominio/mundos/vigilia.js`; vida, reparación, premios y ritmo de la roca en `dominio/mundos/vigilia/defensa.js`; de dónde salen los jefes y subjefes en `vigilia/reserva.js` (se arma sola con `MON`: uno nuevo entra sin tocar nada, pero hay que darle lugar en las oleadas del tercer mapa, lo exige `pruebas/vigilia.test.mjs`). Reglas en `dominio/partida/vigilia/`: `oleadas.js`, `estructuras.js`, `asediar.js` (cómo atacan las estructuras), `meteoritos.js`, `francos.js` (desde dónde disparan los francotiradores), `refuerzos.js` (horda y construcciones enemigas) y `premios.js`. Viaja en `vg` y se lee con nombre en `vigilia/leer.js`. Barras y avisos en `presentacion/hud/vigilia/` (MVVM), dibujo y flechas en `presentacion/dibujo/vigilia.js`, efectos en `presentacion/efectos/vigilia.js` y figuras en `presentacion/graficos/vigilia-sprites.js` |
| El robo de vida de los enemigos | números en `dominio/mundos/robo.js` y `roba` de cada monstruo; reglas en `dominio/partida/carmesi/robo.js` y lo que se anuncia en `carmesi/avisos.js` |
| El registro de mensajes de la partida | `presentacion/hud/registro/` (MVVM; los textos en `textos.js`). Los eventos que lo llenan están en `presentacion/efectos/carmesi.js` y `efectos/meteorito.js` |
| Cómo vuelve quien cae: cuánto tarda y con cuánta vida, si lo reviven o si vuelve solo, y cuánto lo acorta Retorno Veloz | `dominio/partida/revivir.js` (la pasiva, en `refuerzos/catalogo.js`). Los segundos que faltan viajan en `st[42]` y se leen como `vuelve` |
| A quién ve un piloto caído | a quién puede seguir y en qué orden en `dominio/partida/seguir.js`; la cámara, su espera y su rapidez en `presentacion/partida/espectador.js`; el panel en `presentacion/hud/espectador/` (MVVM) y `estilos/espectador.css`. Lo que suena o tiembla «cerca» se mide desde `ojo` (`lejosDelOjo`), no desde el héroe |
| La flecha que dice a dónde ir en la misión | a dónde apunta en `dominio/partida/rumbo.js`; cuándo sale y cuánto dura en `presentacion/dibujo/turno-flecha.js`; cómo se ve en `presentacion/dibujo/rumbo.js` |
| Un mundo nuevo | sus mapas en un archivo propio de `dominio/mundos/` que se agrega al final de `WORLDS`, sus rocas en `mundos/formas.js` y sus colores en `presentacion/graficos/ambientes.js` |
| Los materiales que dan los mapas y cuántos hacen una piel | `dominio/mundos/materiales.js` |
| Cómo bordea las rocas el héroe | `dominio/mundos/rodeo.js` (lo usa `presentacion/partida/terreno.js`) |
| Cómo cruzan las rocas los monstruos | `dominio/partida/saltos.js` (quién vuela: `vuela` en `dominio/mundos/monstruos.js`) |
| Dónde queda lo que cae al suelo | `dominio/partida/suelo.js` |
| Daño, botín o pasivas del «?» | `dominio/partida/` (nombres y combinaciones en `pasivas-catalogo.js`) |
| Las pasivas que se compran en el menú: costos, niveles y cuántas se llevan | `dominio/perfil/pasivas.js` (fuerza de cada nivel en `dominio/partida/pasivas-catalogo.js`; pantalla en `presentacion/menu/pasivas/`) |
| Las evoluciones de pasivas (dos al máximo se juntan en una mejor): cuáles hay, de qué parejas salen y cuánto pegan | cuáles y sus parejas en `dominio/partida/evoluciones-catalogo.js`, cuándo se puede en `dominio/partida/evoluciones.js`, lo que hace cada una y sus números en `dominio/partida/pasivas-evolucionadas.js`. Icono en `presentacion/graficos/evoluciones-iconos.js`, golpes en `presentacion/efectos/evoluciones.js` y lo que rodea al héroe en `presentacion/dibujo/evoluciones.js`. Una pasiva nueva necesita su familia, para que con 4 al máximo siempre haya una evolución (lo exige `pruebas/evoluciones.test.mjs`) |
| Las pasivas que no atacan solas (Eco de Impacto, Filo Ejecutor, Cadencia Ágil, Rebote Elemental, Piel de Espinas, Sello Aislante, Coraza de Reserva, Paso Firme, Brisa de Destello, Maná Fluido, Ojo de Cazador, Pulso de Vigilia) | números en `dominio/partida/refuerzos/catalogo.js`; lo que hacen en `golpes.js`, `defensa.js` y `apoyo.js` de esa carpeta; lo que viaja para dibujar su alcance y rapidez (`eo`) en `visibles.js`. Iconos en `presentacion/graficos/refuerzos-iconos.js`, golpes en `presentacion/efectos/pasivas.js` y las flechas del Ojo de Cazador en `presentacion/dibujo/amenazas.js`. Conservan su efecto al juntarse en una evolución |
| La Flecha Rastreadora: cuánto dura por nivel, qué señala y qué pasivas dice que combinan | `dominio/partida/refuerzos/rastreador.js`. No viaja nada nuevo por la red: cada pantalla la calcula con lo que ya hay en el suelo (`dr`). Flecha en `presentacion/dibujo/rastreador.js` (la punta y el texto, en `flecha-orilla.js`) y el aviso al elegir en `presentacion/hud/eleccion/`. Nunca dice qué sale de la combinación |
| El Pacto de Sangre: cuántos enemigos más salen, cuánto más pegan y cuánto más oro y objetos dan | `dominio/partida/pacto.js`. El anfitrión lo calcula en cada golpe según quién está en la sala, así que no hay nada que deshacer. Todo daño de un enemigo a un héroe debe decir quién lo lanza (`de` o `por`), o no cuenta. Todo lo que decide cuántos monstruos salen (grupos, hordas, oleadas) debe multiplicar por `enemigosConPacto(h)`. `riesgo` en `pasivas-catalogo.js` pone el aviso y evita que toque por no contestar |
| Onda de choque, Estrella fugaz, Drenaje vital y Escudo de luz | `dominio/partida/pasivas-apoyo.js` (lo que se ve: `presentacion/efectos/pasivas.js`) |
| Elegir una pasiva: pausa si juegas solo, inmunidad y segundos con amigos | `dominio/partida/eleccion.js` (panel en `presentacion/hud/eleccion/`) |
| El diccionario de combinaciones | `presentacion/hud/combinaciones/` y `dominio/perfil/combinaciones.js` |
| Comprar, equipar, forjar o mochila | `dominio/perfil/arsenal.js` |
| La ventana de la Forja y la Tienda que enseña qué da un objeto antes de gastar | `presentacion/menu/aviso-objeto/` (`detalle.js`: los datos; `vista.js`: la ventana) y `estilos/aviso-objeto.css`. El costo y el texto del botón los pone el ViewModel de cada sección |
| Las piedras de dragón: cuánto da cada una, lo que sube por nivel y la suerte al colocarla y al sacarla (baja con cada tipo de pieza que ya tiene piedra: `piedrasJunto` en el perfil) | `dominio/objetos/piedras.js`. Cada piedra es un código (`fu` es la de furia +0 y `fu3`, la +3) que se guarda en el perfil y viaja por la sala. Colocar, quitar, limpiar el hueco y abrirlo en las piezas de set que no lo traen (`hue` en el perfil) en `dominio/perfil/piedras.js` (sus precios en `objetos/precios.js`) y mejorar las guardadas (las puestas no), con el mismo costo que los objetos, en `dominio/perfil/herrero.js`. Sección de la Forja en `presentacion/menu/piedras/`; el aviso de Aceptar o Cancelar, que también usa «Tus objetos», en `presentacion/menu/aviso-piedra/` |
| La nave de salida: cuánto tarda, cuánto espera y quién confirma antes de subir | `dominio/partida/abordar.js` y `nave.js`; la pregunta «¿Ya te quieres ir?» (solo donde hay herrero) en `presentacion/hud/subir/` y el botón «Salir de la nave» en `presentacion/hud/bajar/` (MVVM); su dibujo en `presentacion/dibujo/nave.js` |
| Los encargos (misiones opcionales de Jugar): cuáles hay, qué piden y qué dan | `dominio/encargos/catalogo.js` (los textos salen solos de los datos). Cómo se mide el avance y en qué mapas se puede, en `dominio/encargos/avance.js`, con lo que ya viaja por la red y `ec` (cofres del equipo y si hubo furia, `dominio/partida/encargos.js`). Aceptar, cambiar y cobrar (`encg` en el perfil) en `dominio/perfil/encargos.js`. Tarjetas en `presentacion/menu/encargos/` y renglón y avisos de la partida en `presentacion/hud/encargo/` (MVVM) |
| El herrero | reglas, con qué oro y materiales paga (los guardados y los de la misión, sin entregarlos otra vez al terminar) y cuánto sube cada estadística en `dominio/perfil/herrero.js`; casilla, panel y mensajes en `presentacion/menu/herrero/` (`escena.js`: el yunque, los 5 s de forja y el mensaje final; el resultado se decide y se guarda al empezar, no al terminar). Figuras en `presentacion/graficos/herrero-sprites.js`, sonidos en `presentacion/sonido/fragua.js`, estilos en `estilos/herrero.css` |
| Arrastrar algo con el ratón o el dedo | `presentacion/comun/arrastrar.js` |
| El nivel del jugador: experiencia, niveles y puntos | `dominio/perfil/nivel.js` (qué estadísticas suben y cuánto da cada punto: `dominio/heroes/puntos.js`; pantalla en `presentacion/menu/nivel/`) |
| La celebración al volver al menú con un nivel de jugador nuevo | `presentacion/menu/subida/` (MVVM; ahí mismo se ponen los puntos, con las fichas del ViewModel del nivel). Estilos en `estilos/subida.css`, sonido en `presentacion/sonido/subida.js`; quién la abre: `presentacion/partida/terminar.js` |
| «Mi cuenta» y el progreso en la nube | qué hacer cuando dos aparatos no coinciden en `dominio/perfil/sincronia.js`; sesión y guardado en `datos/nube/` (`cuenta.js`: cuándo sube y baja; `firebase.js`: lo único que conoce Firebase; `configuracion.js`: el proyecto). Ventana en `presentacion/menu/cuenta/` (MVVM), reglas de la base en `firebase/firestore.rules`. Ver [firebase.md](firebase.md) |
| Lo que ganas al terminar una misión | `dominio/perfil/recompensas.js` (la pantalla final en `presentacion/resumen/`) |
| Las secciones del menú (Jugar, Héroe, Equipo…) | `presentacion/menu/pestanas/`; cada sección es un `data-pestana` en `index.html`, y un botón con `data-ir="…"` lleva a ella |
| La barra de abajo y sus botones según la situación | `presentacion/menu/escuadron/` |
| En qué grupo sale un objeto (Botas, Cascos, Escudos…) | `dominio/objetos/segmentos.js`; los botones de filtro en `presentacion/menu/segmentos/` |
| Las runas recomendadas por rol | `dominio/objetos/runas-recomendadas.js` |
| Cómo se ve un menú | su carpeta en `presentacion/menu/` |
| La barra, tienda o inventario en partida | su carpeta en `presentacion/hud/` |
| Los datos de un jugador que viajan por la red | `dominio/partida/resumen.js` (se escriben) y `leer-resumen.js` (se leen con nombre) |
| Jugar con el dedo (celular) | cuándo está activo en `presentacion/comun/tactil.js`; palanca y botones en `presentacion/tactil/`; qué hace cada botón, también con el ratón, en `presentacion/partida/botones.js`; tamaño y lugar en `estilos/tactil.css` y el menú en `estilos/tactil-menu.css`; cuánto se aleja la cámara en `presentacion/partida/lienzo.js`; nivel, vida y energía sobre el héroe en `presentacion/dibujo/vitales.js`. Un botón nuevo de la partida necesita su `data-icono`, y un texto con teclas, su versión táctil (`conTecla`, `tutorial/textos-tactil.js` y `recorrido/paradas-tactil.js`) |
| El tutorial | pasos en `dominio/entrenamiento/pasos.js`, textos y panel en `presentacion/tutorial/` |
| La guía «¿qué es cada cosa?» | paradas y textos en `presentacion/recorrido/paradas.js`; el recuadro en `presentacion/recorrido/vista.js` |
| El suelo del mapa | sus colores en `presentacion/graficos/ambientes.js` y `dibujo/escenario.js`; cómo se pinta en `presentacion/dibujo/suelo.js`. En `dibujo/` no se usa `createPattern`: en algunos celulares deja la partida a 6 cuadros por segundo (lo exige `pruebas/suelo.test.mjs`) |
| Algo que brilla en el lienzo | `conResplandor` de `presentacion/dibujo/resplandor.js` (figuras en `dibujo/brillos.js`): pinta el resplandor una vez y lo reutiliza. Un `shadowBlur` en cada cuadro traba los celulares |
| Efectos y escenario | `presentacion/efectos/` y `presentacion/dibujo/` |

## Variables compartidas

El estado que cambia vive en un solo archivo (`dominio/partida/estado.js`, `presentacion/partida/estado.js`, `datos/sala.js`). Los demás lo leen con `import` y, para reemplazarlo, usan su función `set…`.

## Pendiente

- Dividir los archivos más largos de dibujo (`mundo.js`, `crear.js`).
