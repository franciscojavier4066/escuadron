import { enSala, me, myPeer, push, rcode, room, roomState, setHostG } from '../../../datos/sala.js';
import { newHost } from '../../../dominio/partida/crear.js';
import { setH } from '../../../dominio/partida/estado.js';
import { snap } from '../../../dominio/partida/resumen.js';
import { escuadron, fueraDelEscuadron } from '../../../dominio/sala/escuadron.js';

// Sala que comparten los ViewModels del escuadrón y de los mapas.
export const sala = {
  leer() {
    const jugadores = enSala();
    return {
      yo: me,
      miId: myPeer,
      codigo: rcode,
      listos: escuadron(jugadores),
      fuera: fueraDelEscuadron(jugadores),
      enLinea: roomState === 'on',
      sinSala: room === null && roomState === 'off',
    };
  },
  // Cambia lo que ven los demás de mí.
  cambiar(datos) {
    Object.assign(me, datos);
    push(true);
  },
  iniciarMision(jugadores) {
    setH(newHost(jugadores));
    setHostG(snap());
    me.rdy = 0;
    push(true);
  },
};
