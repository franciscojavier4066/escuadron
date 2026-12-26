// Los últimos avisos de la partida. `ahora` son segundos de un reloj cualquiera que solo avanza.
export const REGISTRO = { lineas: 5, dura: 8, seBorra: 1 }; // seBorra: segundos que tarda en desvanecerse

// Si no caben todos, se va primero el más viejo de los comunes: los importantes se quedan hasta cumplir su tiempo.
function recortar(lista) {
  if (lista.length <= REGISTRO.lineas) return lista;
  const comun = lista.findIndex((a) => !a.importante),
    sobra = comun < 0 ? 0 : comun;
  return recortar(lista.filter((_, i) => i !== sobra));
}
export function crearRegistroVM() {
  let lista = [];
  return {
    // aviso: { clase, titulo, texto, clave, importante }. Uno con la misma clave reemplaza al anterior en vez de apilarse.
    agregar(aviso, ahora) {
      const otros = lista.filter((a) => !aviso.clave || a.clave !== aviso.clave);
      lista = recortar([...otros, { ...aviso, t: ahora }]);
    },
    limpiar() {
      lista = [];
    },
    estado(ahora) {
      lista = lista.filter((a) => ahora - a.t < REGISTRO.dura);
      return lista.map(({ clase, titulo, texto, t }) => ({
        clase,
        titulo,
        texto,
        yendose: ahora - t > REGISTRO.dura - REGISTRO.seBorra,
      }));
    },
  };
}
