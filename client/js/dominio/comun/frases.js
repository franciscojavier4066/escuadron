// «a la Hidra», «al Leviatán»: une «a» con un nombre que ya trae su artículo.
export const conA = (nombre) => `a ${nombre}`.replace(/^a el /, 'al ');
