// Botón «Salir de la nave» mientras no despega. `leer` da { nave: [x, y, reloj, despegue, falta], portal, aBordo, jugando }
// (`portal`: a dónde lleva el que está abierto)
// o null; `enviar` le avisa al anfitrión.
import { conA } from '../../../dominio/comun/frases.js';

export function crearBajarVM({ leer, enviar }) {
  let puede = false,
    pedido = false; // ya pulsó: se espera a que el anfitrión lo baje
  return {
    puede: () => puede,
    estado() {
      const s = leer(),
        [, , , despegue, falta] = s?.nave || [];
      if (!s?.aBordo) pedido = false;
      // `falta` no viene si el anfitrión tiene una versión anterior, que no sabe bajar a nadie.
      puede = !!s?.nave && !!s.aBordo && s.jugando && despegue < 0 && falta != null && !pedido;
      if (!puede) return null;
      return {
        titulo: falta < 0 ? 'La nave espera a los demás' : `La nave despega en ${Math.ceil(falta)} s`,
        texto: s.portal
          ? `Para ir ${conA(s.portal)}, salgan de la nave y entren todos al portal.`
          : '¿Te faltó algo? Todavía puedes salir.',
      };
    },
    bajar() {
      if (!puede) return false;
      puede = false;
      pedido = true;
      enviar();
      return true;
    },
  };
}
// Lo que dice el portal: quién falta por bajar de la nave. `enNave` son los nombres de los que están a bordo.
export const textoDelPortal = (enNave) =>
  enNave.length
    ? `${enNave.join(', ')} ${enNave.length > 1 ? 'deben' : 'debe'} salir de la nave para entrar`
    : 'Entren todos aquí';
