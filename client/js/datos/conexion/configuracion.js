// Cómo se conecta el juego. Se elige solo, o se fuerza en el <head> de index.html:
//   <meta name="e5-mode" content="claude|p2p|servidor">
//   <meta name="e5-server" content="wss://servidor/ws">   -> modo servidor con esa dirección
//   <meta name="e5-peer" content="host:puerto">            -> servidor PeerJS propio (opcional)
export const meta = (n) => {
  const m = document.querySelector(`meta[name="${n}"]`);
  return m ? m.content.trim() : '';
};

export const MODO =
  meta('e5-mode') || (meta('e5-server') ? 'servidor' : /\.github\.io$/i.test(location.hostname) ? 'p2p' : 'servidor');
