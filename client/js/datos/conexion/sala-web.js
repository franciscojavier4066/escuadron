// Sala en línea fuera de Claude. Ofrece la misma forma que la sala de Claude
// (presence, peers, onPeers, onConnection, connected), así el juego no nota la diferencia.
// Además tiene abrirSala(codigo) y onProblem(f), que la sala de Claude no ofrece.
// El transporte (WebSocket o PeerJS) se recibe como función y habla con el objeto `red`.
export const presenciaSegura = (p) => Object.freeze(p && typeof p === 'object' && !Array.isArray(p) ? p : {});

export function crearSalaWeb(iniciarTransporte) {
  const peerFns = [],
    connFns = [],
    probFns = [];
  let conn = false,
    prob = null,
    snap = [],
    viejo = false, // llegó algo que `snap` aún no tiene
    aviso = 0;

  const build = () => {
    viejo = false;
    snap = Object.freeze([
      Object.freeze({ peer: red.miId, sameTab: true, isMe: true, kind: 'viewer', guest: false, presence: red.presencia }),
      ...[...red.otros].map(([id, p]) =>
        Object.freeze({ peer: id, sameTab: false, isMe: false, kind: 'viewer', guest: false, presence: p }),
      ),
    ]);
  };
  const notify = () => {
    build();
    const ch = { peers: snap, joined: [], left: [], updated: [] };
    for (const f of peerFns) {
      try {
        f(ch);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const red = {
    miId: 'local',
    presencia: {},
    otros: new Map(),
    enviar() {},
    abrirSala() {},
    // Por qué no se logra entrar: 'sin-ruta', 'sin-senal', 'sin-sala', 'llena', o null si todo va bien.
    problema(t) {
      if (prob === t) return;
      prob = t;
      for (const f of probFns) f(t);
    },
    refrescar() {
      viejo = true;
      // Con temporizador y no con requestAnimationFrame, que se detiene si la pestaña no se ve.
      aviso ||= setTimeout(() => {
        aviso = 0;
        notify();
      }, 16);
    },
    conectado(v) {
      if (conn === v) return;
      conn = v;
      for (const f of connFns) {
        try {
          f(v);
        } catch (e) {
          console.error(e);
        }
      }
    },
    recibir(m) {
      if (!m || typeof m !== 'object') return;
      if (m.t === 'u') {
        red.otros.set(String(m.id), presenciaSegura(m.p));
        red.refrescar();
      } else if (m.t === 'l') {
        red.otros.delete(String(m.id));
        red.refrescar();
      } else if (m.t === 'reset') {
        red.otros.clear();
        red.refrescar();
      }
    },
  };

  // Envío de la presencia propia, como máximo unas 30 veces por segundo.
  let dirty = false,
    timer = 0,
    lastSend = 0;
  const queue = () => {
    dirty = true;
    if (performance.now() - lastSend >= 33) {
      dirty = false;
      lastSend = performance.now();
      red.enviar();
    } else if (!timer)
      timer = setTimeout(() => {
        timer = 0;
        if (dirty) {
          dirty = false;
          lastSend = performance.now();
          red.enviar();
        }
      }, 33);
  };

  const alCambiarPresencia = iniciarTransporte(red);

  const room = {
    presence(patch) {
      const next = { ...red.presencia };
      for (const k in patch) {
        if (patch[k] === null) delete next[k];
        else next[k] = patch[k];
      }
      red.presencia = next;
      alCambiarPresencia();
      queue();
      return Promise.resolve();
    },
    peers() {
      if (viejo) build();
      return snap;
    },
    onPeers(f) {
      peerFns.push(f);
      setTimeout(() => {
        build();
        try {
          f({ peers: snap, joined: snap, left: [], updated: [] });
        } catch (e) {
          console.error(e);
        }
      }, 0);
      return () => {
        const i = peerFns.indexOf(f);
        if (i >= 0) peerFns.splice(i, 1);
      };
    },
    onConnection(f) {
      connFns.push(f);
      setTimeout(() => f(conn), 0);
      return () => {
        const i = connFns.indexOf(f);
        if (i >= 0) connFns.splice(i, 1);
      };
    },
    onProblem(f) {
      probFns.push(f);
    },
    abrirSala(codigo) {
      red.abrirSala(codigo);
    },
    connected() {
      return conn;
    },
    emit() {
      return Promise.resolve();
    },
    on() {
      return () => {};
    },
  };

  build();
  return room;
}
