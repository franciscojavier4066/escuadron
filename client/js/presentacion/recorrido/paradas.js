// Qué explica cada parada y qué parte de la pantalla ilumina (`donde`: selectores, o 'minimapa').
// En el menú, `pestana` es la sección que hay que abrir para verla.
export const MENU = [
  {
    id: 'sala',
    pestana: 'jugar',
    donde: ['#roomBox'],
    titulo: 'Sala',
    texto:
      'Si juegas solo, no hagas nada aquí. Para jugar con amigos, uno pulsa «Crear sala» y comparte el código; los demás lo escriben y pulsan «Unirse».',
  },
  {
    id: 'encargos',
    pestana: 'jugar',
    donde: ['#encargos'],
    titulo: 'Encargos',
    texto:
      'Son misiones extra y opcionales. Acepta una antes de empezar y cúmplela en una sola partida: su avance sale arriba, bajo el objetivo. Si no la logras no pierdes nada y sigue aceptada. Con más estrellas dan más: oro, materiales, piedras, objetos o un huevo de mascota.',
  },
  {
    id: 'mapas',
    pestana: 'jugar',
    donde: ['#worldSel'],
    titulo: 'Mundo y mapa',
    texto:
      'Elige dónde jugar. Al ganar un mapa se abre el siguiente. Los puntos de color marcan en qué dificultad ya lo ganaste.',
  },
  {
    id: 'dificultad',
    pestana: 'jugar',
    donde: ['#diffBtns'],
    titulo: 'Dificultad',
    texto:
      'Más difícil trae más monstruos y más fuertes, pero también más oro y mejores objetos. La elige el anfitrión. Para empezar, Normal.',
  },
  {
    id: 'iniciar',
    pestana: 'jugar',
    donde: ['#barraMision'],
    titulo: 'Empezar la misión',
    texto:
      'Esta barra te sigue en todo el menú. Si estás solo, pulsa «Jugar solo». Con amigos, cada uno pulsa «Estoy listo» y el anfitrión, que es quien creó la sala, pulsa «Iniciar misión».',
  },
  {
    id: 'nivel',
    pestana: 'nivel',
    donde: ['#nivelBarra', '#nivel'],
    titulo: 'Tu nivel de jugador',
    texto:
      'Ganas experiencia en cada misión, más si ganas o juegas en una dificultad alta. Cada nivel te da 1 punto para subir una estadística base de todos tus héroes. Puedes mover los puntos cuando quieras.',
  },
  {
    id: 'heroe',
    pestana: 'heroe',
    donde: ['#roleBtns', '#heroBtns'],
    titulo: 'Tu héroe',
    texto:
      'Elige un rol y uno de sus héroes. El tanque aguanta, el soporte cura, y el luchador, el tirador y el mago hacen daño. Conviene no repetir rol: los monstruos se hacen más fuertes.',
  },
  {
    id: 'hechizos',
    pestana: 'heroe',
    donde: ['#hechizos'],
    titulo: 'Hechizos',
    texto:
      'Son dos ayudas que llevas con cualquier héroe, en D y F. Destello viene gratis en D. Con oro abres los espacios: el primero cuesta 1500 y el otro 3000. Después eliges y cambias los hechizos gratis.',
  },
  {
    id: 'mascotas',
    pestana: 'heroe',
    donde: ['#mascotas'],
    titulo: 'Mascotas',
    texto:
      'Cada mundo tiene un animal que sale de un huevo de su jefe, desde Difícil. Lleva una: te da un bono y ataca sola. Aliméntala para que te acompañe y súbela de nivel con oro y gemas de astucia: con menos objetos puestos, más suerte de que salgan.',
  },
  {
    id: 'equipo',
    pestana: 'equipo',
    donde: ['#slots'],
    titulo: 'Equipamiento',
    texto:
      'Son los objetos que llevas a la misión, uno de cada tipo. Empiezas con 3 espacios y compras más con oro. Cada objeto se activa cuando llegas a su nivel dentro de la partida. Se gastan al usarlos: repáralos aquí con oro.',
  },
  {
    id: 'runas',
    pestana: 'runas',
    donde: ['#runes'],
    titulo: 'Runas',
    texto:
      'Son mejoras gratis que valen en todas tus misiones. Si no sabes cuáles elegir, pulsa «Usar recomendadas». Con «Personalizar» las cambias una por una.',
  },
  {
    id: 'pasivas',
    pestana: 'pasivas',
    donde: ['#pasivas'],
    titulo: 'Pasivas',
    texto:
      'Son los poderes que sueltan los «?» en la partida. Aquí los compras con oro para siempre y los subes hasta el nivel V. Elige 2 y empiezas cada misión con ellos; con oro abres espacios para llevar hasta 5.',
  },
  {
    id: 'tienda',
    pestana: 'tienda',
    donde: ['#shop'],
    titulo: 'Tienda',
    texto:
      'Aquí gastas el oro de tus misiones en objetos que se quedan contigo. Después de comprar, ve a «Equipo» y pulsa «Equipar».',
  },
  {
    id: 'forja',
    pestana: 'forja',
    donde: ['#forja'],
    titulo: 'Forja',
    texto:
      'Aquí creas piezas de los sets de Dragón y de Hielo, las más fuertes. Cada pieza pide 10 escamas o 10 pieles, que sueltan sus jefes, y oro: 1500 la primera de cada set y 30 % más cada siguiente. Más abajo pones piedras de dragón en tus armas, escudos, armaduras y piezas de set. Es para más adelante.',
  },
  {
    id: 'botones',
    pestana: 'jugar',
    donde: ['#barraMenu'],
    titulo: 'Tu oro y los botones',
    texto:
      'Aquí ves tu oro. La Enciclopedia dice cómo se juega y explica cada objeto, monstruo y mapa. Los Logros dan oro. En Controles cambias entre ratón y teclado y prendes el ataque automático.',
  },
];
export const PARTIDA = [
  {
    id: 'objetivo',
    donde: ['#wave'],
    titulo: 'Qué hacer ahora',
    texto:
      'En las misiones aquí dice tu objetivo: explorar la zona, vencer al subjefe para abrir el paso o derrotar al Jefe final. Al lado está el tiempo que queda: si se acaba, empieza la furia final.',
  },
  {
    id: 'minimapa',
    donde: 'minimapa',
    titulo: 'Mapa',
    texto:
      'Avanzas de abajo hacia arriba. Los círculos de color son tu equipo, los puntos rojos son monstruos, los cuadros son cofres y los rombos, plantas de energía (azules) y de vida (verdes). Lo negro aún no lo exploran.',
  },
  {
    id: 'equipo',
    donde: ['#team'],
    titulo: 'Tu equipo',
    texto:
      'La vida y el nivel de cada compañero. Si alguien cae, párense todos los vivos en su círculo 5 segundos para revivirlo; si no, vuelve solo a los 30, con poca vida.',
  },
  {
    id: 'barras',
    donde: ['#vitales'],
    titulo: 'Nivel, vida y energía',
    texto:
      'En el círculo, tu nivel; la línea morada se llena hasta que subes. Verde: tu vida. Azul: tu energía, que se gasta al usar habilidades y se recarga sola. También las llevas en tu héroe.',
  },
  {
    id: 'habilidades',
    donde: ['#ab_q', '#ab_w', '#ab_e', '#ab_r'],
    titulo: 'Tus habilidades',
    texto:
      'Pasa el cursor sobre una para ver qué hace. Si tiene un botón naranja encima, pulsa su tecla o haz clic en ella para aprenderla o subirla. El número grande son los segundos que le faltan.',
  },
  {
    id: 'destello',
    donde: ['#ab_d', '#ab_f'],
    titulo: 'Hechizos D y F',
    texto:
      'En [D] llevas el Destello, un salto rápido para escapar o esquivar. En [F] cabe otro hechizo, como curarte o un escudo. Los espacios se compran y se cambian en Héroe, antes de entrar.',
  },
  {
    id: 'pociones',
    donde: ['#abil .pots'],
    titulo: 'Pociones',
    texto:
      'Se usan con [1] [2] [3] y se compran en la tienda [T]. La de vida sirve desde el nivel 1; la de energía y la de furia, desde el 12.',
  },
  {
    id: 'numeros',
    donde: ['#stc'],
    titulo: 'Oro y defensas',
    texto:
      'Oro de esta misión, probabilidad de golpe crítico, armadura (contra daño físico) y resistencia mágica. Si pierden, te quedas con el 70 % del oro.',
  },
  {
    id: 'pasivas',
    donde: ['#stats'],
    titulo: 'Pasivas «?»',
    texto:
      'Algunos monstruos sueltan un «?». Tócalo y elige 1 de 3 poderes con [1] [2] [3]: solo, el juego se pausa; con amigos, no recibes daño mientras eliges. Caben 4, o más si llevas más de 2 compradas, y ciertas parejas se combinan en uno más fuerte: míralas con [C].',
  },
  {
    id: 'botones',
    donde: ['#potbar'],
    titulo: 'Inventario, tienda y más',
    texto:
      'Inventario [I]: tu equipo y lo que recogiste. Tienda [T]: pociones y cambio de objetos. Combinaciones [C], música [M] y [⚙] para cambiar los controles. Con [A] tu héroe da el básico solo, pero llega menos lejos.',
  },
];
