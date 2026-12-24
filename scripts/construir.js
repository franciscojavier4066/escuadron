// Junta los módulos de client/ para publicar:
//   dist/web/     index.html + juego.js + juego.css (GitHub Pages y servidor propio)
//   dist/claude/  un solo index.html con todo adentro (artefacto de Claude)
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const RAIZ = path.join(__dirname, '..');
const CLIENTE = path.join(RAIZ, 'client');
const SALIDA = path.join(RAIZ, 'dist');

const pagina = fs.readFileSync(path.join(CLIENTE, 'index.html'), 'utf8');
const ESTILOS = /(<link rel="stylesheet" href="estilos\/[^"]+">\s*)+/;
const GUION = '<script type="module" src="js/principal.js"></script>';
const COMPARTIR = '<!-- compartir -->';
for (const [nombre, ok] of [
  ['los estilos', ESTILOS.test(pagina)],
  ['el script', pagina.includes(GUION)],
  ['la marca de compartir', pagina.includes(COMPARTIR)],
])
  if (!ok) throw new Error(`No se encontró ${nombre} en client/index.html`);

const css = [...pagina.matchAll(/href="(estilos\/[^"]+)"/g)]
  .map((m) => fs.readFileSync(path.join(CLIENTE, m[1]), 'utf8'))
  .join('\n');
const js = esbuild.buildSync({
  entryPoints: [path.join(CLIENTE, 'js', 'principal.js')],
  bundle: true,
  format: 'iife',
  charset: 'utf8',
  target: 'es2022',
  legalComments: 'none',
  write: false,
}).outputFiles[0].text;

// Servidor de salas para la página de GitHub Pages. Sin él, los jugadores se conectan entre sí. Ver docs/aws.md.
const SERVIDOR = (process.env.E5_SERVIDOR || '').trim();
if (SERVIDOR && !/^wss:\/\/[^\s"<>&]+$/.test(SERVIDOR)) throw new Error('E5_SERVIDOR debe ser una dirección wss:// completa');
const servidor = SERVIDOR ? `<meta name="e5-server" content="${SERVIDOR}">\n` : '';

const escribir = (archivo, texto) => {
  fs.mkdirSync(path.dirname(archivo), { recursive: true });
  fs.writeFileSync(archivo, texto);
  console.log(`${path.relative(RAIZ, archivo)}  ${Math.round(Buffer.byteLength(texto) / 1024)} KB`);
};
// Los reemplazos van como función para que los "$" del código no se interpreten.
const armar = (estilos, guion, compartir) =>
  pagina
    .replace(ESTILOS, () => estilos)
    .replace(GUION, () => guion)
    .replace(COMPARTIR, () => compartir);

fs.rmSync(SALIDA, { recursive: true, force: true });
escribir(path.join(SALIDA, 'web', 'juego.js'), js);
escribir(path.join(SALIDA, 'web', 'juego.css'), css);
escribir(
  path.join(SALIDA, 'web', 'index.html'),
  armar(`${servidor}<link rel="stylesheet" href="juego.css">\n`, '<script defer src="juego.js"></script>', ''),
);
escribir(
  path.join(SALIDA, 'claude', 'index.html'),
  armar(
    `<meta name="e5-mode" content="claude">\n<style>\n${css}</style>\n`,
    `<script>\n${js.replace(/<\/script/gi, '<\\/script')}</script>`,
    '<claude-share></claude-share>',
  ),
);
