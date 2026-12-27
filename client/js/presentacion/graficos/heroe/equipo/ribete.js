import { QC } from '../../../../dominio/objetos/calidad.js';

// Color de los detalles de una pieza según su calidad. Las normales (y las de set) usan los suyos.
export const ribete = ({ q }) => (q ? QC[q] : null);
