// El brillo que palpita cambia de uno en uno: así basta con unas pocas imágenes por figura.
export const pasoDeBrillo = (brillo) => Math.max(0, Math.round(brillo));

// Mitad del lado de la imagen: en píxeles del lienzo (px) y en unidades del mapa (mundo).
// El resplandor se mide en píxeles, no crece con la cámara, y deja de verse a una vez y media su valor.
export function medidas(medio, brillo, escala) {
  const px = Math.ceil(medio * escala + brillo * 1.5) + 1;
  return { px, mundo: px / escala };
}
