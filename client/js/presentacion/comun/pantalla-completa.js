// Llena la pantalla y la pone en horizontal donde se puede (Android). En iPhone no existe: ahí se juega con la barra de Safari.
// Hay que llamarla desde un toque. Si el navegador no quiere, el juego sigue igual.
export async function llenarPantalla() {
  try {
    await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' });
    await screen.orientation?.lock?.('landscape');
  } catch {
    // Sin permiso o sin soporte.
  }
}
