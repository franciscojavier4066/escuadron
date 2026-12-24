import { conPeso } from './peso.js';
import { conTenacidad } from './tenacidad.js';

// El objeto como queda con su calidad: lo que pesa y la tenacidad que da.
export const segunCalidad = (it, q) => conTenacidad(conPeso(it, q), q);
