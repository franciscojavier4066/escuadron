const PROBLEMAS = {
  'sin-ruta':
    'La sala existe, pero tu red y la del anfitrión no logran conectarse. Sigo intentando. Si no entra, prueben con otra red, por ejemplo compartiendo internet del celular.',
  'sin-senal': 'No hay respuesta del servicio que conecta a los jugadores. Sigo intentando; revisa tu internet.',
  'sin-sala': 'No encontré esa sala. Revisa el código y que tu amigo siga dentro de la sala.',
  llena: 'Esa sala ya está llena.',
};
// Con estos se vuelve a la pantalla de «Crear sala / Unirse».
const SIN_ENTRADA = ['sin-sala', 'llena'];
const MIN_CODIGO = 4,
  MAX_CODIGO = 6;

// Crear, unirse y salir de una sala privada. `leer` da { codigo, modo, hayRed, enMenu }.
export function crearSalaVM({ leer, crearCodigo, cambiarCodigo }) {
  let aviso = '',
    buscado = false; // ya se terminó de buscar la sala en línea

  const salir = () => {
    if (leer().codigo && leer().enMenu) cambiarCodigo('');
  };
  return {
    estado() {
      const { codigo, modo, hayRed } = leer();
      return {
        pantalla: hayRed ? (codigo ? 'dentro' : 'fuera') : buscado ? 'sin-red' : 'buscando',
        codigo,
        enClaude: modo === 'claude',
        aviso,
      };
    },
    textoRed(estado) {
      const { codigo } = leer();
      if (estado === 'wait') return 'Conectando…';
      if (estado === 'off') return 'Sin conexión en línea';
      if (codigo) return `Conectado a la sala ${codigo}`;
      return 'En línea';
    },
    terminarBusqueda: () => (buscado = true),
    crear() {
      if (!leer().enMenu) return;
      aviso = '';
      cambiarCodigo(crearCodigo(), true);
    },
    // Devuelve el motivo si el código no sirve.
    unirse(texto) {
      if (!leer().enMenu) return '';
      const c = String(texto || '')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, MAX_CODIGO);
      if (c.length < MIN_CODIGO) return 'Escribe el código de la sala (5 letras o números).';
      aviso = '';
      cambiarCodigo(c);
      return '';
    },
    salir,
    problema(motivo) {
      if (SIN_ENTRADA.includes(motivo)) salir();
      aviso = PROBLEMAS[motivo] || '';
      return aviso;
    },
  };
}
