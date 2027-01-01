// Parte el contenido de una sección en fichas que se pueden buscar: una tarjeta, una habilidad, un paso o un párrafo.
const LISTAS = '.eg, .achg, .cbg, .kit, .steps';

function textos(nodo) {
  const paseo = document.createTreeWalker(nodo, NodeFilter.SHOW_TEXT),
    salen = [];
  while (paseo.nextNode()) salen.push(paseo.currentNode.data);
  return salen;
}
// El subtítulo también cuenta al buscar («cascos»), sin lo que va entre paréntesis. De un héroe, solo su nombre.
const temaDe = (h4) =>
  h4.matches('.ehero')
    ? textos(h4)[0]
    : textos(h4)
        .join(' ')
        .replace(/\(.*\)/, '');

export function fichasDe(seccion, html) {
  const molde = document.createElement('template'),
    salen = [];
  molde.innerHTML = html;
  let cabeza = null,
    tema = '';
  const agregar = (nodo, lista) =>
    salen.push({
      seccion,
      cabeza,
      tema,
      titulo: nodo.querySelector('b')?.textContent || '',
      texto: textos(nodo).join(' '),
      nodo,
      lista,
    });
  for (const hijo of molde.content.children) {
    if (hijo.matches('h4')) {
      cabeza = hijo;
      tema = temaDe(hijo);
      // La pasiva del héroe está en su propio subtítulo.
      if (hijo.matches('.ehero')) salen.push({ seccion, cabeza, tema, titulo: tema, texto: textos(hijo).join(' ') });
    } else if (hijo.matches(LISTAS)) {
      // Lo que falta descubrir no se busca, y una pieza de set ya sale en Objetos.
      for (const x of hijo.children) if (!x.matches('.no, [data-repetida]')) agregar(x, hijo);
    } else agregar(hijo, null);
  }
  return salen;
}
