// Con qué se maneja al héroe en la computadora: 'raton' o 'teclado'. De fábrica, teclado (pedido de Francisco).
// `perfil.ctl` queda vacío hasta que el jugador elige, para saber si hay que preguntarle.
export const MODO_INICIAL = 'teclado';
export const modoDe = (perfil) => perfil.ctl || MODO_INICIAL;
