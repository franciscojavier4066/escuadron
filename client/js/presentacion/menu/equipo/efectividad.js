// Cómo se ve la efectividad de un objeto en sus casillas. La comparten la silueta, «Tus objetos» y la barra de la partida.
// Al 100 % no se muestra nada: solo aparece cuando hay algo que contar.
const CLASE = { bien: '', baja: 'baja', nula: 'nula' };
export const claseEfectividad = (estado) => (CLASE[estado] ? 'gasto-' + CLASE[estado] : '');
export const barraEfectividad = ({ efectividad, estado }) =>
  efectividad < 100
    ? `<s class="efe ${CLASE[estado]}" style="--e:${efectividad}%"></s>${estado === 'bien' ? '' : `<strong class="efn ${CLASE[estado]}">${efectividad}%</strong>`}`
    : '';
export const textoEfectividad = ({ efectividad, estado }) =>
  `Efectividad ${efectividad} %` +
  (estado === 'nula' ? ': no da nada hasta que la repares' : estado === 'baja' ? ': repárala pronto' : '');
