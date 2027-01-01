// La capa de datos no conoce las pantallas: avisa lo que pasó y la presentación decide qué pintar.
// Avisos: guardado(enLinea), perfil(), perfilGuardado(), cuenta(), red(estado), jugadores(), sala(terminoDeBuscar),
// problema(motivo o null).
const oyentes = {};
export function alAvisar(tipo, f) {
  (oyentes[tipo] = oyentes[tipo] || []).push(f);
}
export function avisar(tipo, dato) {
  for (const f of oyentes[tipo] || []) f(dato);
}
