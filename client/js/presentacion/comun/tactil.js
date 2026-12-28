// ¿Se juega con el dedo? Empieza según la pantalla y cambia solo si se usa el dedo o el ratón.
// Es de este aparato, no del perfil: la misma cuenta puede jugar en la PC y en el celular.
let activo = false;
const oyentes = [];

export const tactil = () => activo;
export const alCambiarTactil = (f) => oyentes.push(f);
// «Cerrar (T)» con teclado; «Cerrar» con el dedo.
export const conTecla = (texto, tecla) => (activo ? texto : `${texto} (${tecla})`);

function cambiar(v) {
  if (v === activo) return;
  activo = v;
  document.body.classList.toggle('tactil', v); // los estilos de celular cuelgan de esta clase
  for (const f of oyentes) f();
}
export function iniciarTactil() {
  cambiar(matchMedia('(hover: none) and (pointer: coarse)').matches);
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch') cambiar(true);
      if (e.pointerType === 'mouse') cambiar(false);
    },
    true,
  );
}
