import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearCuenta } from '../client/js/datos/nube/cuenta.js';
import { OtraRevision } from '../client/js/datos/nube/firebase.js';
import { defProf, normProf } from '../client/js/dominio/perfil/perfil.js';
import { CATALOGO, esNuevo } from '../client/js/dominio/perfil/sincronia.js';
import { crearCuentaVM } from '../client/js/presentacion/menu/cuenta/viewmodel.js';

const jugado = (oro) => normProf({ ...defProf(), gold: oro, exp: 500, tot: { m: 3, win: 1, k: 9, best: 4 } });

// Una nube en memoria con las mismas reglas de revisión que Firebase.
function crearNube() {
  const fichas = new Map();
  return { fichas, caida: false };
}
function aparato(nube, oro) {
  const textos = new Map();
  let prof = oro ? jugado(oro) : defProf(),
    oir;
  const sesion = { uid: 'ana' };
  const ver = () => {
    if (nube.caida) throw new Error('red');
  };
  const servicio = {
    alCambiarSesion: (f) => (oir = f),
    entrar: async () => oir({ uid: sesion.uid, correo: 'x' }),
    salir: async () => oir(null),
    leer: async (uid) => (ver(), nube.fichas.get(uid) ?? null),
    async guardar(uid, datos, rev) {
      ver();
      if ((nube.fichas.get(uid)?.rev ?? 0) !== rev) throw new OtraRevision();
      nube.fichas.set(uid, { ...datos, rev: rev + 1, cuando: 1 });
      if (nube.cortar) throw new Error('se guardó, pero la respuesta no llegó');
      return rev + 1;
    },
    borrarCuenta: async () => (nube.fichas.delete(sesion.uid), oir(null)),
  };
  const a = {
    sesion,
    enMision: false,
    oro: () => prof.gold,
    cambiar(n) {
      prof.gold = n;
      a.cuenta.tocar();
    },
    cuenta: crearCuenta({
      conectar: async () => servicio,
      almacen: { leer: (c) => textos.get(c) ?? null, guardar: (c, t) => textos.set(c, t) },
      perfil: { leer: () => prof, poner: (p) => (prof = normProf(p)) },
      puedeReemplazar: () => !a.enMision,
      alCambiar() {},
      espera: 1e6, // en las pruebas se sincroniza a mano
    }),
    async entrar(uid = 'ana') {
      sesion.uid = uid;
      await a.cuenta.conectarse();
      await a.cuenta.entrar();
      await a.cuenta.sincronizar();
    },
  };
  return a;
}
const oroEnNube = (nube, uid = 'ana') => JSON.parse(nube.fichas.get(uid).perfil).gold;

test('nube: lo jugado en un aparato aparece en uno nuevo, y de vuelta', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const nube = crearNube(),
    pc = aparato(nube, 900),
    cel = aparato(nube);
  await pc.entrar();
  assert.equal(oroEnNube(nube), 900);
  await cel.entrar();
  assert.equal(cel.oro(), 900);
  cel.cambiar(1200);
  await cel.cuenta.sincronizar();
  await pc.cuenta.sincronizar();
  assert.equal(pc.oro(), 1200);
  assert.equal(pc.cuenta.estado().choque, null);
});

test('nube: con dos progresos distintos pregunta, no toca ninguno y guarda copia del otro', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  for (const [cual, queda] of [
    ['aqui', 50],
    ['nube', 900],
  ]) {
    const nube = crearNube(),
      pc = aparato(nube, 900),
      cel = aparato(nube, 50);
    await pc.entrar();
    await cel.entrar();
    const { choque } = cel.cuenta.estado();
    assert.equal(choque.aqui.oro, 50);
    assert.equal(choque.nube.oro, 900);
    cel.cambiar(60);
    await cel.cuenta.sincronizar();
    assert.equal(oroEnNube(nube), 900, 'sin elegir no se sube nada');
    cel.cambiar(50);
    await cel.cuenta.elegir(cual);
    assert.equal(cel.oro(), queda);
    assert.equal(oroEnNube(nube), queda);
    cel.cuenta.recuperar();
    assert.equal(cel.oro(), queda === 50 ? 900 : 50);
  }
});

test('nube: jugar sin conexión en los dos aparatos termina en pregunta, no en pérdida', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const nube = crearNube(),
    pc = aparato(nube, 900),
    cel = aparato(nube);
  await pc.entrar();
  await cel.entrar();
  nube.caida = true;
  pc.cambiar(1000);
  await pc.cuenta.sincronizar();
  assert.equal(pc.cuenta.estado().guardado, 'sin-conexion');
  cel.cambiar(700);
  nube.caida = false;
  await cel.cuenta.sincronizar();
  await pc.cuenta.sincronizar();
  assert.equal(pc.cuenta.estado().choque.nube.oro, 700);
  assert.equal(pc.oro(), 1000);
});

test('nube: si se guardó pero la respuesta no llegó, no pregunta', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const nube = crearNube(),
    pc = aparato(nube, 900);
  await pc.entrar();
  nube.cortar = true;
  pc.cambiar(1000);
  await pc.cuenta.sincronizar();
  nube.cortar = false;
  pc.cambiar(1100);
  await pc.cuenta.sincronizar();
  assert.equal(pc.cuenta.estado().choque, null);
  assert.equal(oroEnNube(nube), 1100);
});

test('nube: a media misión no se cambia el progreso', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const nube = crearNube(),
    pc = aparato(nube, 900),
    cel = aparato(nube);
  await pc.entrar();
  cel.enMision = true;
  await cel.entrar();
  assert.equal(cel.oro(), defProf().gold);
  cel.enMision = false;
  await cel.cuenta.sincronizar();
  assert.equal(cel.oro(), 900);
});

test('nube: otra persona en el mismo aparato no se queda con el progreso ajeno sin que se lo pregunten', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const nube = crearNube(),
    pc = aparato(nube, 900);
  await pc.entrar();
  await pc.cuenta.salir();
  assert.equal(pc.oro(), 900);
  await pc.entrar('beto');
  assert.equal(pc.cuenta.estado().choque.nube, null);
  assert.equal(nube.fichas.has('beto'), false);
  await pc.cuenta.elegir('nube');
  assert.ok(esNuevo(normProf(JSON.parse(nube.fichas.get('beto').perfil))));
  assert.equal(oroEnNube(nube), 900);
});

test('nube: en un aparato ajeno, salir quita mi progreso y devuelve el que había', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const nube = crearNube(),
    pc = aparato(nube, 900),
    amigo = aparato(nube, 50),
    vacia = aparato(nube);
  await pc.entrar();
  await amigo.entrar();
  await amigo.cuenta.elegir('nube');
  amigo.cambiar(1500);
  await amigo.cuenta.salirSinDejarNada();
  assert.equal(oroEnNube(nube), 1500);
  assert.equal(amigo.oro(), 50);
  assert.equal(amigo.cuenta.estado().respaldo, false);
  await vacia.entrar();
  assert.equal(vacia.oro(), 1500);
  await vacia.cuenta.salirSinDejarNada();
  assert.equal(vacia.oro(), defProf().gold);
});

test('nube: en un aparato ajeno sin conexión no se quita nada', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const nube = crearNube(),
    pc = aparato(nube, 900);
  await pc.entrar();
  nube.caida = true;
  pc.cambiar(1000);
  await assert.rejects(pc.cuenta.salirSinDejarNada(), { code: 'sin-guardar' });
  assert.equal(pc.oro(), 1000);
  assert.equal(pc.cuenta.estado().fase, 'dentro');
});

test('nube: una versión vieja del juego no baja ni pisa el progreso de una nueva', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const nube = crearNube(),
    pc = aparato(nube, 900);
  await pc.entrar();
  Object.assign(nube.fichas.get('ana'), { catalogo: CATALOGO + 1, rev: 7 });
  pc.cambiar(10);
  await pc.cuenta.sincronizar();
  assert.equal(pc.cuenta.estado().guardado, 'actualizar');
  assert.equal(oroEnNube(nube), 900);
});

test('nube: borrar la cuenta borra lo de la nube y deja lo del aparato', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const nube = crearNube(),
    pc = aparato(nube, 900);
  await pc.entrar();
  await pc.cuenta.borrar();
  pc.cambiar(950);
  await pc.cuenta.sincronizar();
  assert.equal(nube.fichas.size, 0);
  assert.equal(pc.oro(), 950);
  assert.equal(pc.cuenta.estado().fase, 'fuera');
});

test('cuenta: la ventana se abre sola para elegir y se puede dejar para después', async () => {
  let choque = { aqui: { nombre: 'A', nivel: 1, oro: 1, objetos: 0, misiones: 1 }, nube: null };
  const vm = crearCuentaVM({
    estado: () => ({ fase: 'dentro', guardado: 'pendiente', correo: '', respaldo: true, choque }),
    sincronizar() {},
    entrar: () => Promise.reject({ code: 'auth/popup-blocked' }),
  });
  assert.equal(vm.estado().visible, true);
  vm.cerrar();
  assert.equal(vm.estado().visible, false);
  vm.volverAlMenu();
  assert.equal(vm.estado().visible, true);
  choque = null;
  assert.equal(vm.estado().visible, false);
  await vm.entrar();
  assert.match(vm.estado().falla, /ventanas emergentes/);
});

test('cuenta: con correo se entra, se crea o se pide otra contraseña según el modo', async () => {
  const hecho = [];
  const vm = crearCuentaVM({
    estado: () => ({ fase: 'fuera', guardado: 'pendiente', correo: '', respaldo: false, choque: null }),
    conectarse() {},
    entrarConCorreo: async (...a) => Promise.reject((hecho.push(['entrar', ...a]), { code: 'auth/invalid-credential' })),
    crearConCorreo: async (...a) => hecho.push(['crear', ...a]),
    recuperarClave: async (...a) => hecho.push(['olvide', ...a]),
  });
  vm.abrir();
  await vm.enviar(' a@b.mx ', 'secreta');
  assert.match(vm.estado().falla, /no coinciden/);
  vm.cambiarModo('crear');
  assert.equal(vm.estado().falla, '');
  await vm.enviar('a@b.mx', 'secreta');
  assert.match(vm.estado().aviso, /confirmar/);
  vm.cambiarModo('olvide');
  await vm.enviar('a@b.mx');
  assert.equal(vm.estado().modo, 'entrar');
  assert.deepEqual(hecho, [
    ['entrar', 'a@b.mx', 'secreta'],
    ['crear', 'a@b.mx', 'secreta'],
    ['olvide', 'a@b.mx'],
  ]);
});
