import { WW } from '../../dominio/comun/constantes.js';
import { WH } from '../../dominio/mundos/mapa.js';
import { camX, camY } from '../partida/estado.js';
import { H2, W, cx } from '../partida/lienzo.js';
import { ambienteActual, losaDeSuelo } from './escenario.js';
import { LOSA, losasPara, sueloVisible } from './suelo-medidas.js';

// Las losas que caben en la pantalla, ya juntas en una imagen. No usar createPattern en el lienzo del juego: en algunos
// celulares saca todo el dibujo de la tarjeta gráfica y la partida baja de 60 a 6 cuadros por segundo.
let imagen = null,
  hecha = '';
function losas() {
  const columnas = losasPara(W),
    filas = losasPara(H2),
    ambiente = ambienteActual(),
    clave = [ambiente, columnas, filas].join();
  if (hecha !== clave) {
    imagen ??= document.createElement('canvas');
    imagen.width = columnas * LOSA;
    imagen.height = filas * LOSA;
    const q = imagen.getContext('2d'),
      losa = losaDeSuelo(ambiente);
    q.imageSmoothingEnabled = false;
    for (let y = 0; y < filas; y++) for (let x = 0; x < columnas; x++) q.drawImage(losa, x * LOSA, y * LOSA, LOSA, LOSA);
    hecha = clave;
  }
  return { columnas, filas };
}
export function dibujarSuelo() {
  const { columnas, filas } = losas(),
    { x, y } = sueloVisible(camX, camY, columnas, filas, WW, WH);
  if (x.largo && y.largo) cx.drawImage(imagen, x.recorte, y.recorte, x.largo, y.largo, x.desde, y.desde, x.largo, y.largo);
}
