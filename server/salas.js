// Salas: reenvía la presencia de cada jugador solo a quienes están en la misma sala (campo rc = código).
// Sin código se está en la sala pública, que se reparte en grupos para que nadie reciba datos de cientos de personas.
const { LIMITES } = require('./limites');

const ACTIVO = 2 * 60 * 1000; // sin mandar nada en este tiempo, ya no está jugando
const codigoDe = (p) => (typeof p.rc === 'string' ? p.rc.slice(0, 8) : '');
const texto = (m) => JSON.stringify(m);

function crearSalas(ahora = Date.now) {
  const salas = new Map(); // clave -> Set de jugadores

  const mandar = (c, msg) => {
    if (c.ws.readyState === 1) c.ws.send(msg);
  };
  // A quien va lento no se le acumulan mensajes: se anota de quién le falta lo último y se manda al ponerse al día.
  const presencia = (c, o, msg) => {
    if (c.ws.bufferedAmount > LIMITES.bytesEnEspera) c.faltan.add(o);
    else {
      c.faltan.delete(o);
      mandar(c, msg || texto({ t: 'u', id: o.id, p: o.p }));
    }
  };
  const companeros = (c) => [...(salas.get(c.sala) || [])].filter((o) => o !== c);

  const salir = (c) => {
    const sala = salas.get(c.sala);
    if (!sala) return;
    sala.delete(c);
    if (!sala.size) salas.delete(c.sala);
    const adios = texto({ t: 'l', id: c.id });
    for (const o of sala) {
      o.faltan.delete(c);
      mandar(o, adios);
    }
    c.sala = null;
    c.faltan.clear();
  };
  const conLugar = (clave) => (salas.get(clave)?.size || 0) < LIMITES.porSala;
  const buscarSala = (codigo) => {
    if (codigo) return conLugar('p:' + codigo) ? 'p:' + codigo : null;
    let i = 0;
    while (!conLugar('publica:' + i)) i++;
    return 'publica:' + i;
  };
  const entrar = (c, codigo) => {
    salir(c);
    c.codigo = codigo;
    mandar(c, texto({ t: 'reset' }));
    c.sala = buscarSala(codigo);
    if (!c.sala) {
      mandar(c, texto({ t: 'full' }));
      return;
    }
    if (!salas.has(c.sala)) salas.set(c.sala, new Set());
    salas.get(c.sala).add(c);
    for (const o of companeros(c)) presencia(c, o);
  };

  return {
    recibir(c, p) {
      c.p = p;
      c.ultimo = ahora();
      const codigo = codigoDe(p);
      if (codigo !== c.codigo) entrar(c, codigo);
      if (!c.sala) return;
      const msg = texto({ t: 'u', id: c.id, p });
      for (const o of companeros(c)) presencia(o, c, msg);
    },
    salir,
    alDia(c) {
      for (const o of [...c.faltan]) presencia(c, o);
    },
    // Cuántos juegan en salas privadas; una pestaña olvidada no cuenta.
    jugando() {
      let n = 0;
      for (const [clave, sala] of salas) if (clave.startsWith('p:')) for (const c of sala) if (ahora() - c.ultimo < ACTIVO) n++;
      return n;
    },
  };
}

module.exports = { crearSalas };
