import { meta } from './configuracion.js';

// Transporte por WebSocket con server/server.js (AWS, tu computadora, etc.).
export function iniciarServidor(red) {
  let ws = null,
    retry = 1000;
  red.enviar = () => {
    if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'p', p: red.presencia }));
  };
  const connect = () => {
    const url = meta('e5-server') || (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
    try {
      ws = new WebSocket(url);
    } catch (e) {
      setTimeout(connect, retry);
      return;
    }
    ws.onopen = () => {
      retry = 1000;
      red.enviar();
    };
    ws.onmessage = (e) => {
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      if (m.t === 'hi') {
        red.miId = String(m.id);
        red.conectado(true);
        red.refrescar();
      } else if (m.t === 'full') red.problema('llena');
      else red.recibir(m);
    };
    ws.onclose = () => {
      red.conectado(false);
      red.otros.clear();
      red.refrescar();
      setTimeout(connect, retry);
      retry = Math.min(retry * 2, 15000);
    };
  };
  connect();
  let codigo = '';
  return () => {
    const rc = red.presencia.rc || '';
    if (rc === codigo) return;
    codigo = rc;
    red.problema(null);
  };
}
