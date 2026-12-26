// Secciones del menú. Solo una se ve a la vez; el historial se abre desde los botones de arriba.
const PESTANAS = [
  { id: 'jugar', n: 'Jugar' },
  { id: 'heroe', n: 'Héroe' },
  { id: 'equipo', n: 'Equipo' },
  { id: 'runas', n: 'Runas' },
  { id: 'pasivas', n: 'Pasivas' },
  { id: 'tienda', n: 'Tienda' },
  { id: 'forja', n: 'Forja' },
];
const TODAS = [...PESTANAS.map((p) => p.id), 'historial'];

export function crearPestanasVM() {
  let abierta = TODAS[0];
  return {
    estado: () => ({ abierta, pestanas: PESTANAS.map((p) => ({ ...p, abierta: p.id === abierta })) }),
    // Dice si cambió de sección.
    ir(id) {
      if (!TODAS.includes(id) || id === abierta) return false;
      abierta = id;
      return true;
    },
  };
}
