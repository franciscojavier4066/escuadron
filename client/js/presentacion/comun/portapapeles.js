// Copia un texto. En la app de Android lo hace la app, porque su WebView puede negar el permiso.
export async function copiarTexto(texto) {
  if (globalThis.EscuadronAndroid) globalThis.EscuadronAndroid.copiar(texto);
  else await navigator.clipboard.writeText(texto);
}
