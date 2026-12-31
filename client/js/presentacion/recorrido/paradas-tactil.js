// Lo que cambia en la guía para quien juega con el dedo: { id: texto }. Con null, esa parada no sale porque no se ve en el celular.
const TEXTO = {
  botones:
    'Aquí ves tu oro. La Enciclopedia dice cómo se juega y explica cada objeto, monstruo y mapa. Los Logros dan oro. En Controles decides qué hace solo tu héroe. Desliza la fila para ver los demás.',
  barras:
    'Van en tu héroe. Arriba, tu nivel: el aro morado se llena hasta que subes. Abajo, en verde tu vida y en azul tu energía, que se gasta al usar habilidades y se recarga sola.',
  habilidades:
    'Toca una para lanzarla al enemigo más cercano. Si brilla en naranja tienes un punto: tócala para aprenderla o subirla. El número grande son los segundos que le faltan. Qué hace cada una se lee en Héroe, en el menú.',
  destello:
    'El rayo es el Destello, un salto rápido hacia donde caminas para escapar o esquivar. Puedes llevar otro hechizo más, como curarte o un escudo: su espacio se compra en Héroe, antes de entrar.',
  pociones:
    'Tócalas para beberlas. Se compran en la tienda (🛒). La de vida sirve desde el nivel 1; la de energía y la de furia, desde el 12.',
  numeros: null,
  equipo: null,
  pasivas:
    'Algunos monstruos sueltan un «?». Pasa sobre él y elige 1 de 3 poderes: solo, el juego se pausa; con amigos, no recibes daño mientras eliges. Ciertas parejas se combinan en uno más fuerte: míralas en ☰.',
};
// Lo que en el celular está en otro lugar: { id: dónde }.
const DONDE = { barras: 'heroe' };
const TEXTO_PARTIDA = {
  botones:
    'Inventario (🎒): tu equipo y lo que recogiste. Tienda (🛒): pociones y cambio de objetos. Menú (☰): combinaciones, controles, música y salir.',
};
export const paraDedo = (paradas) => {
  const enPartida = !paradas[0].pestana;
  return paradas
    .filter((p) => !enPartida || TEXTO[p.id] !== null)
    .map((p) => {
      if (!enPartida) return p.id === 'botones' ? { ...p, texto: TEXTO.botones } : p;
      return { ...p, donde: DONDE[p.id] || p.donde, texto: TEXTO_PARTIDA[p.id] || TEXTO[p.id] || p.texto };
    });
};
