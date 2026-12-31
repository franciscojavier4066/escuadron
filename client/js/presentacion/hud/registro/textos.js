import { textoBono } from '../../../dominio/mundos/reliquias.js';
import { SELLO } from '../../../dominio/mundos/robo.js';

// Mensajes del robo de vida, tal como los pidió Francisco.
const pct = (v) => Math.round(v * 100);
export const deRobo = ({ enemigo, vida, jugador }) => ({
  clase: 'robo',
  clave: 'robo' + enemigo + jugador,
  titulo: 'Robo de vida',
  texto: `${enemigo} drenó ${vida} HP a ${jugador}.`,
});
export const deEspinas = ({ reflejo, bloqueo, jugador }) => {
  const partes = jugador
    ? [reflejo && `reflejó ${reflejo} de daño`, bloqueo && `bloqueó el ${bloqueo}% del robo de vida`]
    : [reflejo && `Reflejaste ${reflejo} de daño`, bloqueo && `${reflejo ? 'b' : 'B'}loqueaste el ${bloqueo}% del robo de vida`];
  return {
    clase: 'espinas',
    clave: 'espinas' + (jugador || ''),
    titulo: 'Espinas',
    texto: `${jugador ? jugador + ' ' : ''}${partes.filter(Boolean).join(' y ')}.`,
  };
};
export const GOLEM = {
  clase: 'peligro',
  importante: true,
  titulo: 'Gólem Carmesí',
  texto: 'Vínculo de sangre activo — prioriza romperlo para frenar el robo de vida.',
};
export const GOLEM_ROTO = { clase: 'espinas', titulo: 'Gólem Carmesí', texto: 'Vínculo de sangre roto.' };
export const METEORITO = {
  clase: 'peligro',
  importante: true,
  titulo: 'Meteorito de Sangre',
  texto: '¡Impacto! Zona de drenaje activa: rompe la roca para cortar la curación.',
};
export const METEORITO_ROTO = {
  clase: 'espinas',
  importante: true,
  titulo: 'Meteorito de Sangre',
  texto: `Roca rota. Sello de eclipse por ${SELLO.dura} s: te roban ${pct(SELLO.freno)}% menos de vida y tú robas ${pct(SELLO.robo)}%.`,
};
export const TIEMPO_AGOTANDOSE = {
  clave: 'tiempo',
  clase: 'peligro',
  importante: true,
  titulo: 'Tiempo',
  texto: 'Queda 1 minuto. Después llegan subjefes sin parar, llueven meteoritos y el jefe se enfurece.',
};
export const FURIA = {
  clave: 'tiempo',
  clase: 'robo',
  importante: true,
  titulo: 'Furia final',
  texto: 'El jefe es más rápido y pega más fuerte, y cada segundo empeora. Los subjefes que llegan no dan nada: ¡ve por el jefe!',
};
// `jugador`: quién la recogió; vacío si fuiste tú.
export const deReliquia = ({ reliquia, jugador }) => ({
  clase: 'reliquia',
  clave: 'reliquia',
  importante: true,
  titulo: 'Reliquia',
  texto: `${jugador ? jugador + ' encontró' : 'Encontraste'} la reliquia ${reliquia.n}. Todo el equipo gana ${textoBono(reliquia)} en esta misión.`,
});
// `jugador`: a quién le salió; vacío si fue a ti. Cada quien tiene su línea, porque un jefe puede soltar varios.
export const deHuevo = ({ mascota, jugador }) => ({
  clase: 'reliquia',
  clave: 'huevo' + jugador,
  importante: true,
  titulo: 'Huevo',
  texto: jugador
    ? `A ${jugador} le salió un huevo de ${mascota.n}.`
    : `¡Te salió un huevo de ${mascota.n}! Al terminar, ábrelo en Héroe.`,
  // Para el aviso grande: en el celular solo cabe un renglón, el siguiente queda detrás del registro.
  corto: jugador ? `Huevo para ${jugador}` : `¡Huevo de ${mascota.n}!`,
});
