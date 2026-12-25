// Topes del servidor. Son amplios para jugar normal: varios amigos en la misma casa comparten IP.
const num = (nombre, normal) => Number(process.env[nombre]) || normal;

const LIMITES = {
  jugadores: num('MAX_PEERS', 300), // conexiones en total
  porIp: num('MAX_POR_IP', 20), // conexiones a la vez desde una misma casa
  nuevasPorMinuto: num('MAX_NUEVAS', 60), // conexiones nuevas por minuto desde una misma casa
  porSala: num('MAX_POR_SALA', 10), // 5 juegan; el resto es margen para quien se reconecta o mira
  bytesPorMensaje: 32 * 1024, // una partida llena usa unos 5 KB
  mensajesPorSegundo: 60, // el juego manda como máximo 30
  mensajesDeGolpe: 240, // tras un corte de red pueden llegar varios juntos
  descartadosParaCerrar: 1200, // si insiste mucho más, se cierra
  bytesEnEspera: 256 * 1024, // a quien va lento se le manda solo lo último
};

// Detrás de Caddy (HOST=127.0.0.1) la IP real es la última que Caddy anota; de frente, la del propio socket.
const TRAS_PROXY = /^(127\.|::1$|localhost$)/.test(process.env.HOST || '');
function ipDe(req) {
  const anotada =
    TRAS_PROXY &&
    String(req.headers['x-forwarded-for'] || '')
      .split(',')
      .pop()
      .trim();
  const ip = (anotada || req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  // En IPv6 una casa tiene toda una red /64.
  return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
}

// Cuenta las conexiones de cada IP: abiertas a la vez y nuevas en el último minuto.
function crearPortero({ porIp, nuevasPorMinuto }) {
  const abiertas = new Map();
  let nuevas = new Map();
  return {
    entra(ip) {
      const n = (nuevas.get(ip) || 0) + 1,
        a = abiertas.get(ip) || 0;
      nuevas.set(ip, n);
      if (n > nuevasPorMinuto || a >= porIp) return false;
      abiertas.set(ip, a + 1);
      return true;
    },
    sale(ip) {
      const a = (abiertas.get(ip) || 0) - 1;
      if (a > 0) abiertas.set(ip, a);
      else abiertas.delete(ip);
    },
    nuevoMinuto() {
      nuevas = new Map();
    },
  };
}

// Ritmo de mensajes de un jugador: 'pasa', 'sobra' (se descarta) o 'cierra'.
function crearRitmo({ mensajesPorSegundo, mensajesDeGolpe, descartadosParaCerrar }, ahora = Date.now) {
  let saldo = mensajesDeGolpe,
    antes = ahora(),
    descartados = 0;
  return () => {
    const t = ahora();
    saldo = Math.min(mensajesDeGolpe, saldo + ((t - antes) / 1000) * mensajesPorSegundo);
    antes = t;
    if (saldo >= 1) {
      saldo--;
      descartados = Math.max(0, descartados - 1);
      return 'pasa';
    }
    return ++descartados > descartadosParaCerrar ? 'cierra' : 'sobra';
  };
}

module.exports = { LIMITES, ipDe, crearPortero, crearRitmo };
