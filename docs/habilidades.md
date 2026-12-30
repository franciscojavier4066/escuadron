# Habilidades de los héroes

Las 40 habilidades (Q, W, E y R de 10 héroes) salen de un solo catálogo, `client/js/dominio/heroes/kits/`. De ahí leen la partida, la barra, el selector de héroe, la Enciclopedia, los textos y los efectos: un número se cambia en un solo lugar.

## Catálogo

| Héroe | Tecla | Habilidad | Qué hace | Recarga | Costo | Anticipación |
|---|---|---|---|---|---|---|
| Brannor | Q | Tajo giratorio | Giras con tu hacha 360° y golpeas a cada enemigo que toca la hoja. Los deja con un sangrado leve 3 s. | 6 s | 40 energía | 0.15 s |
| Brannor | W | Estandarte de guerra | Clavas un estandarte 6 s y te curas 10 %. Los aliados dentro de su círculo hacen +20 % de daño y la lentitud y el congelado les duran 40 % menos. | 13 s | 65 energía | 0.25 s |
| Brannor | E | Embestida de yunque | Das un salto corto hacia el cursor y caes como un yunque: dañas y aturdes 1 s a los que estén donde caes. | 9 s | 50 energía | 0.15 s |
| Brannor | R | Furia del titán | Golpeas el suelo: el centro estalla y salen cuatro ondas sísmicas en cruz. Hace mucho daño y aturde 1.5 s a quien alcance. | 50 s | 125 energía | 0.35 s |
| Kael | Q | Tajo carmesí | Cortas hacia el frente con tu propia sangre. Abre una herida 4 s: el herido sangra y recibe 15 % más daño de todos. | 6 s | 9 % vida | 0.15 s |
| Kael | W | Velo de sangre | Durante 4 s, la mitad de la vida que te quiten los golpes vuelve como un escudo de 3 s. | 12 s | 5 % vida | 0.15 s |
| Kael | E | Salto degollador | Apareces a la espalda del enemigo más cercano al cursor y le das un golpe que siempre es crítico. | 9 s | 7 % vida | 0.15 s |
| Kael | R | Pacto escarlata | Tu sangre estalla a tu alrededor. Hace más daño según la vida que te falte, hasta el doble, y te devuelve 15 % de ese daño como vida. | 55 s | 12 % vida | 0.35 s |
| Égida | Q | Embate de escudo | Golpeas en cono con el escudo: dañas a los enemigos de enfrente y los empujas lejos de tu equipo. | 7 s | 35 energía + 5 % vida | 0.15 s |
| Égida | W | Bastión resonante | Levantas el escudo 3.5 s: los proyectiles que lleguen de frente rebotan contra los enemigos. También ganas un escudo de 15 % de tu vida. | 14 s | 40 energía + 4 % vida | 0.15 s |
| Égida | E | Marcha férrea | Durante 4 s tu equipo no pesa, corres 15 % más y nada te hace lento. Los enemigos cercanos van por ti 3 s y ganas +30 de defensas. | 12 s | 40 energía + 4 % vida | 0.15 s |
| Égida | R | Ciudadela | Levantas un domo de 7 s donde estás. Absorbe todo el daño que reciban los pilotos dentro, hasta 90 % de tu vida máxima; luego se rompe. | 60 s | 85 energía + 9 % vida | 0.3 s |
| Gorrak | Q | Puño sísmico | Golpeas el suelo y una grieta corre en línea recta. Quiebra la armadura 4 s: reciben 20 % más daño físico. | 7 s | 35 energía + 5 % vida | 0.2 s |
| Gorrak | W | Corteza viva | Una piedra gira a tu alrededor hasta 10 s y bloquea por completo el siguiente golpe fuerte. Al romperse, sus trozos dañan a los enemigos cercanos. | 10 s | 40 energía + 4 % vida | 0.15 s |
| Gorrak | E | Temblor | La tierra se hunde a tu alrededor: arrastra a los enemigos comunes hacia ti y los deja lentos 2.5 s. | 11 s | 50 energía + 4 % vida | 0.2 s |
| Gorrak | R | Avalancha | Tres derrumbes caen uno tras otro hacia el cursor, cada vez más grandes y marcados en el suelo. Cada uno daña y aturde 0.8 s. | 65 s | 100 energía + 9 % vida | 0.3 s |
| Lumen | Q | Lanza solar | Un rayo de luz en línea recta: cura a cada aliado que atraviesa y daña a cada enemigo. Tú recibes la mitad de la curación. | 7 s | 70 energía | 0.2 s |
| Lumen | W | Vínculo vital | Te unes 6 s al aliado más cercano al cursor y los dos se curan. Mientras dure, la mitad de lo que se cure uno también le llega al otro. | 11 s | 65 energía | 0.15 s |
| Lumen | E | Rocío protector | Una lluvia de luz limpia veneno, quemadura y hielo de los aliados en el área. Por 3 s no se los vuelven a poner y corren 20 % más. | 11 s | 75 energía | 0.2 s |
| Lumen | R | Renacer estelar | Revives a todos los caídos con 50 % de vida y curas 35 % al resto. Un pulso de luz sale de ti y de cada revivido: daña y aturde 0.5 s. | 80 s | 170 energía | 0.35 s |
| Tempo | Q | Aguja temporal | Clavas una aguja en el enemigo más cercano al cursor: lo daña y lo deja lento. A los 1.5 s el daño se repite, también en los que tenga pegados. | 6 s | 55 energía | 0.15 s |
| Tempo | W | Burbuja de estasis | Una burbuja congela 3 s los proyectiles enemigos que la tocan y al cerrarse los borra. Los pilotos dentro se curan cada segundo. | 13 s | 65 energía | 0.2 s |
| Tempo | E | Acelerar | Tú y los aliados cercanos recuperan 2 s de sus demás habilidades y atacan 30 % más rápido por 4 s. | 14 s | 70 energía | 0.2 s |
| Tempo | R | Detener el tiempo | Dañas el área y ahí el tiempo casi se detiene 3.5 s: enemigos y proyectiles van 80 % más lentos (los jefes, 40 %). Tu escuadrón se mueve normal. | 70 s | 155 energía | 0.35 s |
| Rhea | Q | Tiro perforante | Una flecha atraviesa a todos en línea recta. Hace 20 % más de daño por cada enemigo que ya cruzó, hasta el doble. | 5 s | 40 energía | 0.15 s |
| Rhea | W | Trampa de red | Dejas una trampa 12 s. Cuando un enemigo la pisa, la red atrapa a los que estén cerca y no se mueven por 2 s. Puedes tener 2. | 11 s | 55 energía | 0.2 s |
| Rhea | E | Paso lateral | Te deslizas a un lado y esquivas lo que venga. Tu siguiente ataque básico (4 s) hace 120 % más de daño. | 8 s | 45 energía | 0.15 s |
| Rhea | R | Bombardeo orbital | Marcas tres círculos en el cursor y un haz del cielo cae en cada uno, uno tras otro. En el centro golpean los tres. | 55 s | 140 energía | 0.25 s |
| Sable | Q | Salva triple | Tres balas en un abanico corto; cada una pega al primer enemigo que encuentra. De cerca, las tres le dan al mismo. | 6 s | 50 energía | 0.15 s |
| Sable | W | Mina de humo | Estalla y empuja a los enemigos. El humo queda 3 s: los que toca fallan sus golpes y los proyectiles que entran se desvían. | 13 s | 55 energía | 0.35 s |
| Sable | E | Gancho de escape | Un gancho te jala hacia atrás y dejas un señuelo 3 s donde estabas. Los enemigos comunes cercanos atacan al señuelo. | 12 s | 55 energía | 0.15 s |
| Sable | R | Ejecución | Un solo disparo que cruza el mapa y atraviesa a todos. Hace más daño a quien le quede menos vida, hasta el doble. | 60 s | 155 energía | 0.35 s |
| Pira | Q | Cometa | Un cometa cae en el cursor y daña el área. Deja brasas 3 s que siguen quemando a quien las pise. | 6 s | 55 energía | 0.3 s |
| Pira | W | Muro de ceniza | Levantas 4 s una pared de ceniza de lado a lado: los enemigos no ven ni disparan a través de ella, y al cruzarla se queman y van lentos. | 13 s | 65 energía | 0.25 s |
| Pira | E | Impulso ígneo | Un destello corto hacia el cursor. El camino queda en llamas 2.5 s y daña cada medio segundo a quien lo pise. | 11 s | 70 energía | 0.15 s |
| Pira | R | Lluvia de meteoros | Los meteoros caen en tres anillos, del centro hacia afuera. Cada anillo estalla después del anterior y cubre un área enorme. | 60 s | 155 energía | 0.3 s |
| Voltra | Q | Descarga | Un arco eléctrico pega al enemigo más cercano al cursor y salta hasta a 4 más que estén cerca, cada vez con un poco menos de fuerza. | 5 s | 50 energía | 0.15 s |
| Voltra | W | Jaula estática | Un anillo eléctrico queda 4 s en el cursor. El enemigo que cruce el borde, para entrar o salir, recibe daño y queda aturdido. | 12 s | 65 energía | 0.2 s |
| Voltra | E | Salto de chispa | Te teletransportas hacia el cursor y dejas un clon eléctrico. Los enemigos comunes atacan al clon, que al final estalla. | 12 s | 55 energía | 0.15 s |
| Voltra | R | Tormenta en cadena | Un rayo rebota hasta 10 veces y aturde. Busca primero a élites y jefes, y vuelve a ellos entre salto y salto con la mitad de fuerza. | 55 s | 155 energía | 0.35 s |

Extras que no estaban en el pedido y se dejaron para no debilitar el papel de cada héroe: el estandarte de Brannor lo cura 10 %, la marcha de Égida sigue provocando y su bastión da escudo, el pacto de Kael lo cura, la burbuja de Tempo cura adentro y la corteza de Gorrak solo se gasta con golpes de 4 % de su vida o más.

## Cómo viaja en una sala (hasta 5 pilotos)

1. Quien pulsa envía su acción por presencia: `[secuencia, tecla, x, y]`. En su pantalla la anticipación empieza al instante.
2. El anfitrión comprueba rango, recarga y energía, y guarda el lance (`preparar`). El efecto sale cuando termina la anticipación (`pasoLances`).
3. El anfitrión avisa a los demás con un evento: `z<piloto><tecla>, x, y, haciaX, haciaY`. Nada más: ni daño, ni radio, ni duración. Cada PC dibuja con las medidas del catálogo.
4. Lo que solo sabe el anfitrión va como suceso, `z<piloto><tecla>!`: se rompió el domo, pisaron la trampa, se repitió la aguja. `zc` devuelve segundos de recarga al equipo.
5. Lo que dura (domo, velo, corteza, estandarte, marcha, vínculo) viaja en los bits de estado del piloto, así que se ve aunque se pierda el evento.

El formato está en `dominio/partida/habilidades/avisar.js` y se lee en `presentacion/efectos/habilidades/index.js`.

## Agregar o cambiar una habilidad

| Paso | Dónde |
|---|---|
| Nombre, texto, números, costo, recarga y anticipación (0.15 a 0.35 s) | `dominio/heroes/kits/<héroe>.js` |
| Lo que hace | `dominio/partida/habilidades/heroes/<héroe>.js`, registrada en `EFECTOS` de `lanzar.js`. Zonas, control, aliados y defensas ya tienen su módulo en esa carpeta |
| Si mueve al héroe | `salto` en el kit y `dominio/heroes/desplazamiento.js` |
| Icono de 24×24 | `presentacion/graficos/habilidades/<héroe>.js` |
| Lo que se ve | `presentacion/efectos/habilidades/<héroe>.js`, con las figuras de `presentacion/efectos/figuras/` |
| Pruebas | `pruebas/habilidades.test.mjs` (catálogo) y `pruebas/habilidades-efectos.test.mjs` (lo que hace) |

El perfil no guarda nada de las habilidades (solo el héroe elegido y las gemas por tecla), así que cambiar un kit no necesita migración.

## Revisión previa al rediseño (30 dic 2026)

**Habilidades que se parecían.**

- W de Brannor y de Kael eran la misma (+30 % de velocidad de ataque 4 s), y sus dos Q golpeaban alrededor.
- Conos: E de Brannor, E de Kael, Q de Gorrak y W de Pira.
- Escudos: W de Égida, de Gorrak y de Lumen.
- +60 % de velocidad de ataque: W de Rhea y de Sable.
- Líneas de proyectiles: Q de Rhea, de Sable y de Voltra.
- Zonas de lentitud: E de Lumen, Q de Tempo y E de Gorrak.
- Área inmediata en el cursor: E de Rhea, Q de Pira y W de Voltra. Área con retardo: E de Sable y de Pira.

**Textos cortos o ambiguos.** «Golpea a todo lo que te rodea» (Q de Kael) no decía el alcance ni el costo en vida; las W de Rhea, Lumen y Gorrak no decían a quién ni cuánto; «Pacto» no explicaba nada. Ninguna mostraba icono ni elemento.

**Dónde se pintaban las tarjetas.** Marcado en `hud/barra/armar.js`, estado en `hud/barra/viewmodel.js` (con «▲ Aprender»), pintado en `hud/barra/vista.js`, recuadro en `hud/descripcion/` y estilos en `estilos/partida.css` y `tactil.css`. No había icono, el velo de recarga era una cortina vertical y en el celular el botón de aprender tapaba la casilla. La Enciclopedia no tenía sección de héroes.

**Sincronización.** El anfitrión aplicaba el daño al instante, sin anticipación, y los demás dibujaban el efecto con la presencia de quien lo lanzó, no con lo que el anfitrión aceptó: si lo rechazaba, el efecto se veía igual.

**Pruebas que dependían de los kits.** Ninguna fijaba nombres, costos, recargas ni daño. De forma indirecta los usaban las de tutorial, automático, equilibrio, hud, menú, niveles, subidas y objetos de los mundos. La de objetos se adaptó porque ahora el efecto sale después de la anticipación.
