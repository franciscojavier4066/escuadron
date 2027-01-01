import { esc } from '../../../comun/dom.js';
import { tramos } from './coincidencias.js';

function resaltar(nodo, palabras) {
  const paseo = document.createTreeWalker(nodo, NodeFilter.SHOW_TEXT),
    hojas = [];
  while (paseo.nextNode()) hojas.push(paseo.currentNode);
  for (const hoja of hojas)
    for (const [desde, hasta] of tramos(hoja.data, palabras).reverse()) {
      const trozo = hoja.splitText(desde),
        marca = document.createElement('mark');
      trozo.splitText(hasta - desde);
      trozo.replaceWith(marca);
      marca.append(trozo);
    }
  return nodo;
}

// «Amuletos (13)» cuenta toda la sección: aquí confundiría con lo encontrado.
const sinConteo = (h4) => {
  const fin = h4.lastChild;
  if (fin?.nodeType === Node.TEXT_NODE) fin.data = fin.data.replace(/ \(\d+\)$/, '');
  return h4;
};

// Pinta los resultados con las mismas tarjetas de cada sección.
export function pintarResultados(destino, r, consulta) {
  const copia = (nodo) => resaltar(document.importNode(nodo, true), r.palabras);
  const boton = (s, texto) => `<button type="button" class="eb-ir" data-et="${s.id}">${texto}</button>`;
  destino.innerHTML =
    r.total || r.accesos.length
      ? `<p class="in" role="status">${r.total} ${r.total === 1 ? 'resultado' : 'resultados'} para «${esc(consulta)}»</p>`
      : `<p class="in" role="status">No hay nada con «${esc(consulta)}». Prueba con otra palabra o con menos letras.</p>`;
  if (r.accesos.length)
    destino.insertAdjacentHTML(
      'beforeend',
      `<div class="eb-accesos">${r.accesos.map((s) => boton(s, `Abrir ${s.n} ›`)).join('')}</div>`,
    );
  for (const s of r.secciones) {
    destino.insertAdjacentHTML('beforeend', `<div class="eb-sec"><b>${s.n} (${s.total})</b>${boton(s, 'Ver sección ›')}</div>`);
    for (const g of s.grupos) {
      if (g.cabeza) destino.append(sinConteo(copia(g.cabeza)));
      let lista = null,
        original = null;
      for (const f of g.fichas) {
        if (!f.nodo) continue;
        if (!f.lista) destino.append(copia(f.nodo));
        else {
          if (original !== f.lista) destino.append((lista = document.importNode(f.lista, false)));
          lista.append(copia(f.nodo));
        }
        original = f.lista;
      }
    }
  }
}
