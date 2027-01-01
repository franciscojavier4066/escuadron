import { gemSvg } from '../../graficos/iconos.js';
import { itemSvg } from '../../graficos/objetos-iconos.js';

// El dibujo de lo que se pone en el yunque: un objeto (`it`) o una piedra de dragón (`gema`).
export const iconoDe = ({ it, gema }, tamano) => (gema ? gemSvg(gema, tamano) : itemSvg(it, tamano));
