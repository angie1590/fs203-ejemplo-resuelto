// Pruebas automatizadas con el ejecutor integrado de Node.js (node --test).
// Usan el almacenamiento en memoria, por lo que no necesitan una base de datos.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { crearApp } = require('../src/app');
const { repositorioEnMemoria } = require('../src/repositorio');

let servidor;
let url;

before(async () => {
  servidor = crearApp(repositorioEnMemoria()).listen(0);
  await new Promise((resolver) => servidor.once('listening', resolver));
  url = `http://127.0.0.1:${servidor.address().port}`;
});

after(() => servidor.close());

test('GET /salud responde con estado ok', async () => {
  const respuesta = await fetch(`${url}/salud`);
  assert.equal(respuesta.status, 200);
  const cuerpo = await respuesta.json();
  assert.equal(cuerpo.estado, 'ok');
  assert.ok(cuerpo.version);
});

test('POST /pedidos crea un pedido válido', async () => {
  const respuesta = await fetch(`${url}/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cliente: 'Ana', producto: 'Pizza', cantidad: 2 }),
  });
  assert.equal(respuesta.status, 201);
  const pedido = await respuesta.json();
  assert.equal(pedido.cliente, 'Ana');
  assert.equal(pedido.cantidad, 2);
  assert.ok(pedido.id);
});

test('POST /pedidos rechaza una cantidad inválida', async () => {
  const respuesta = await fetch(`${url}/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cliente: 'Ana', producto: 'Pizza', cantidad: 0 }),
  });
  assert.equal(respuesta.status, 400);
});

test('GET /pedidos devuelve la lista de pedidos', async () => {
  const respuesta = await fetch(`${url}/pedidos`);
  assert.equal(respuesta.status, 200);
  const pedidos = await respuesta.json();
  assert.ok(Array.isArray(pedidos));
  assert.ok(pedidos.length >= 1);
});

test('GET /pedidos/:id devuelve 404 si el pedido no existe', async () => {
  const respuesta = await fetch(`${url}/pedidos/9999`);
  assert.equal(respuesta.status, 404);
});
