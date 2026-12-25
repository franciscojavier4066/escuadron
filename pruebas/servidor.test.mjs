import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import net from 'node:net';
import { createRequire } from 'node:module';
import test from 'node:test';
import WebSocket from 'ws';

const require = createRequire(import.meta.url);
const { crearPortero, crearRitmo, LIMITES } = require('../server/limites.js');
const { crearSalas } = require('../server/salas.js');
const { rutaDe } = require('../server/pagina.js');

let seq = 0;
const jugador = () => {
  const c = { id: 'j' + ++seq, p: {}, sala: null, codigo: null, faltan: new Set(), ultimo: 0, recibido: [] };
  c.ws = { readyState: 1, bufferedAmount: 0, send: (m) => c.recibido.push(JSON.parse(m)) };
  return c;
};
const de = (c, t) => c.recibido.filter((m) => m.t === t);

test('sala: la presencia llega solo a los compañeros y al salir se avisa', () => {
  const salas = crearSalas(),
    [a, b, otro] = [jugador(), jugador(), jugador()];
  salas.recibir(a, { rc: 'AAAAA', x: 1 });
  salas.recibir(b, { rc: 'AAAAA', x: 2 });
  salas.recibir(otro, { rc: 'BBBBB', x: 3 });
  assert.deepEqual(de(b, 'u')[0], { t: 'u', id: a.id, p: { rc: 'AAAAA', x: 1 } });
  assert.deepEqual(de(a, 'u').at(-1).p.x, 2);
  assert.equal(de(otro, 'u').length, 0);
  assert.equal(salas.jugando(), 3);
  salas.salir(b);
  assert.deepEqual(de(a, 'l'), [{ t: 'l', id: b.id }]);
});

test('sala llena: avisa a quien ya no cabe y deja entrar cuando alguien sale', () => {
  const salas = crearSalas(),
    dentro = Array.from({ length: LIMITES.porSala }, jugador),
    tarde = jugador();
  for (const c of dentro) salas.recibir(c, { rc: 'AAAAA' });
  salas.recibir(tarde, { rc: 'AAAAA' });
  assert.equal(de(tarde, 'full').length, 1);
  assert.equal(de(dentro[0], 'u').filter((m) => m.id === tarde.id).length, 0);
  salas.recibir(tarde, { rc: '' });
  salas.salir(dentro[0]);
  salas.recibir(tarde, { rc: 'AAAAA' });
  assert.equal(de(tarde, 'full').length, 1);
});

test('sala pública: se reparte en grupos', () => {
  const salas = crearSalas(),
    gente = Array.from({ length: LIMITES.porSala + 1 }, jugador);
  for (const c of gente) salas.recibir(c, {});
  assert.notEqual(gente[0].sala, gente.at(-1).sala);
  assert.equal(salas.jugando(), 0);
});

test('conexión lenta: no se le acumulan mensajes y al final recibe lo último', () => {
  const salas = crearSalas(),
    [a, lento] = [jugador(), jugador()];
  salas.recibir(a, { rc: 'AAAAA', x: 0 });
  salas.recibir(lento, { rc: 'AAAAA' });
  lento.recibido = [];
  lento.ws.bufferedAmount = LIMITES.bytesEnEspera + 1;
  for (let x = 1; x <= 50; x++) salas.recibir(a, { rc: 'AAAAA', x });
  assert.equal(lento.recibido.length, 0);
  lento.ws.bufferedAmount = 0;
  salas.alDia(lento);
  assert.deepEqual(
    de(lento, 'u').map((m) => m.p.x),
    [50],
  );
});

test('una pestaña olvidada en una sala no cuenta como jugando', () => {
  let t = 0;
  const salas = crearSalas(() => t);
  salas.recibir(jugador(), { rc: 'AAAAA' });
  assert.equal(salas.jugando(), 1);
  t = 3 * 60 * 1000;
  assert.equal(salas.jugando(), 0);
});

test('portero: tope por casa sin afectar a las demás', () => {
  const p = crearPortero({ porIp: 2, nuevasPorMinuto: 4 });
  assert.deepEqual([p.entra('a'), p.entra('a'), p.entra('a'), p.entra('b')], [true, true, false, true]);
  p.sale('a');
  assert.equal(p.entra('a'), true);
  p.sale('a');
  assert.equal(p.entra('a'), false); // quinta conexión en el mismo minuto
  p.nuevoMinuto();
  assert.equal(p.entra('a'), true);
});

test('ritmo: 30 mensajes por segundo pasan siempre; una inundación se descarta y se cierra', () => {
  let t = 0;
  const normal = crearRitmo(LIMITES, () => t);
  for (let i = 0; i < 3000; i++) {
    t += 33;
    assert.equal(normal(), 'pasa');
  }
  const abuso = crearRitmo(LIMITES, () => 0),
    pasos = Array.from({ length: 2000 }, abuso);
  assert.equal(pasos.filter((p) => p === 'pasa').length, LIMITES.mensajesDeGolpe);
  assert.equal(pasos.at(-1), 'cierra');
  // Inundar poco a poco, sin agotar del todo el saldo, también termina cerrando.
  const lento = crearRitmo(LIMITES, () => (t += 1));
  assert.ok(Array.from({ length: 4000 }, lento).includes('cierra'));
});

test('página: no acepta direcciones mal formadas ni salir de la carpeta', () => {
  assert.equal(rutaDe('/juego', '/js/a.js?v=1'), '/juego/js/a.js');
  for (const mala of ['/%E0%A4%A', '/a%00b', '/..%2f..%2fetc/passwd']) assert.equal(rutaDe('/juego', mala), null);
});

test('el servidor sigue en pie con mensajes y direcciones hostiles', async () => {
  const PORT = 18000 + (process.pid % 2000),
    s = spawn('node', ['server/server.js'], { env: { ...process.env, PORT, HOST: '127.0.0.1' } });
  try {
    await new Promise((ok) => s.stdout.once('data', ok));
    await new Promise((ok) => {
      const c = net.connect(PORT, '127.0.0.1', () => c.end('GET /%E0%A4%A HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n'));
      c.on('data', () => {}).on('close', ok);
    });
    const hostiles = [
      (w) => w.send('x'.repeat(200000)),
      (w) => w._socket.write(Buffer.from([0xff, 0xff, 0xff, 0xff])),
      (w) => w.send('{"t":"p","p":{"rc":{"toString":1,"valueOf":1}}}'),
      (w) => w.send(`{"t":"p","p":{"a":${'['.repeat(15000)}${']'.repeat(15000)}}}`),
    ];
    for (const mandar of hostiles)
      await new Promise((ok) => {
        const w = new WebSocket(`ws://127.0.0.1:${PORT}/ws`);
        w.on('error', () => {}).on('close', ok);
        w.on('open', () => {
          mandar(w);
          setTimeout(() => w.terminate(), 100);
        });
      });
    const url = `http://127.0.0.1:${PORT}`;
    assert.equal(await (await fetch(url + '/health')).text(), 'ok');
    assert.equal(await (await fetch(url + '/jugando')).text(), '0');
    assert.equal((await fetch(url + '/jugando', { headers: { 'X-Forwarded-For': '1.2.3.4' } })).status, 404);
  } finally {
    s.kill();
  }
});
