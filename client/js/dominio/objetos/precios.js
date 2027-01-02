// Lo que cuesta cada objeto en oro. De aquí salen también el costo de repararlo y lo que pagan si cae repetido.
// En la Tienda depende del nivel que pide el objeto: los primeros suben poco y los más fuertes, más.
export const PRECIO = { 3: 200, 5: 400, 7: 550, 9: 750, 10: 900, 12: 1100, 13: 1250, 15: 1700, 18: 2600 };
// No se venden, pero sí se reparan y se pueden repetir: los de los sets de Dragón y Hielo y los propios de un mundo.
export const PRECIO_SET = 2300;
export const PRECIO_MUNDO = 2000;

export const PARTE_AL_REPARAR = 0.3; // reparar de 0 a 100 % cuesta el 30 % del precio
export const PARTE_REPETIDO = 0.22; // un objeto repetido se cambia por el 22 % del precio
// Lo que cobran por las piedras de dragón: limpiar el hueco donde se rompió una y quitar una ya puesta.
export const PRECIO_LIMPIAR = 800;
export const PRECIO_QUITAR_PIEDRA = 400;
// Abrir un hueco en una pieza de set que no lo trae. Como en la Forja, cada uno hace más caro el siguiente de ese set.
export const PRECIO_HUECO = { oro: 1500, sube: 0.3 };
// Lo que cobra el herrero por cada material que falte, en el orden de MATS: caro a propósito, para que convenga buscarlos.
export const PRECIO_MATERIAL = [500, 900, 1500, 400];
// Y además, comprarle baja el éxito de esa mejora: 10 puntos menos, sean cuantos sean los materiales.
export const SUERTE_POR_COMPRAR = 0.1;
export const oroPorRepetido = (it) => Math.floor(it.p * PARTE_REPETIDO);
