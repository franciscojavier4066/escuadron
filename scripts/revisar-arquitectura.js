// Hace cumplir las reglas de capas:
//   dominio      -> solo dominio, y sin navegador (DOM, Canvas, red ni guardado)
//   datos        -> datos y dominio
//   presentacion -> presentacion, datos y dominio
//   viewmodel.js -> sin navegador, sin datos y sin vistas: recibe por parámetro cómo leer y guardar
// Uso: node scripts/revisar-arquitectura.js [carpeta]  (por defecto, client/js)
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const eslintScope = require('eslint-scope');

const RAIZ = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..', 'client', 'js');
const PERMITIDO = { dominio: ['dominio'], datos: ['datos', 'dominio'], presentacion: ['presentacion', 'datos', 'dominio'] };
const JS =
  'Array Boolean Date Error Infinity JSON Map Math NaN Number Object Promise RegExp Set String WeakMap WeakSet isFinite isNaN parseFloat parseInt undefined'.split(
    ' ',
  );
const NAVEGADOR_EN_DATOS = ['document', 'HTMLElement', 'Image', 'Path2D'];
// Únicos lugares de datos que tocan el documento: leer <meta> y cargar PeerJS.
const DOCUMENTO_PERMITIDO = ['datos/conexion/configuracion.js', 'datos/conexion/peerjs.js'];

const archivos = fs
  .readdirSync(RAIZ, { recursive: true })
  .map((a) => a.split(path.sep).join('/'))
  .filter((a) => a.endsWith('.js'));
const errores = [];
for (const archivo of archivos) {
  const codigo = fs.readFileSync(path.join(RAIZ, archivo), 'utf8');
  let arbol;
  try {
    arbol = acorn.parse(codigo, { ecmaVersion: 2022, sourceType: 'module', ranges: true, locations: true });
  } catch (e) {
    errores.push(`${archivo}:${e.loc?.line ?? 1}: no se puede leer (${e.message})`);
    continue;
  }
  const capa = archivo.split('/')[0];
  if (archivo === 'principal.js') continue;
  if (!PERMITIDO[capa]) {
    errores.push(`${archivo}: está fuera de dominio, datos y presentacion`);
    continue;
  }
  const esViewModel = archivo.endsWith('/viewmodel.js');
  for (const nodo of arbol.body) {
    if (!nodo.source) continue;
    const destino = path.posix.join(path.posix.dirname(archivo), nodo.source.value);
    if (!archivos.includes(destino)) errores.push(`${archivo}: importa ${nodo.source.value}, que no existe`);
    else if (!PERMITIDO[capa].includes(destino.split('/')[0])) errores.push(`${archivo}: ${capa} no puede importar ${destino}`);
    else if (esViewModel && /^datos\/|\/vista\.js$|^presentacion\/comun\//.test(destino))
      errores.push(`${archivo}: un ViewModel no puede importar ${destino}`);
  }
  const globales = eslintScope.analyze(arbol, { ecmaVersion: 2022, sourceType: 'module' }).globalScope.through;
  for (const { identifier } of globales) {
    const n = identifier.name;
    if (capa === 'dominio' && !JS.includes(n))
      errores.push(`${archivo}:${identifier.loc.start.line}: el dominio no puede usar ${n}`);
    if (esViewModel && !JS.includes(n)) errores.push(`${archivo}:${identifier.loc.start.line}: un ViewModel no puede usar ${n}`);
    if (capa === 'datos' && NAVEGADOR_EN_DATOS.includes(n) && !DOCUMENTO_PERMITIDO.includes(archivo))
      errores.push(`${archivo}:${identifier.loc.start.line}: datos no puede usar ${n}`);
  }
}
if (errores.length) {
  console.error(errores.join('\n'));
  process.exit(1);
}
console.log(`OK: ${archivos.length} módulos respetan las capas`);
