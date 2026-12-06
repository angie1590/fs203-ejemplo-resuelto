const express = require('express');
const { version } = require('../package.json');

function crearApp(repositorio) {
  const app = express();
  app.use(express.json());

  // Ruta de salud: la usan Docker Compose, Kubernetes y Render para saber si la API funciona.
  app.get('/salud', async (req, res) => {
    try {
      const baseDatos = await repositorio.comprobar();
      res.json({ estado: 'ok', version, baseDatos });
    } catch (error) {
      res.status(503).json({ estado: 'error', version, baseDatos: 'sin conexión', detalle: error.message });
    }
  });

  app.get('/pedidos', async (req, res, next) => {
    try {
      res.json(await repositorio.listar());
    } catch (error) {
      next(error);
    }
  });

  app.get('/pedidos/:id', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'El id debe ser un número entero positivo' });
      }
      const pedido = await repositorio.obtener(id);
      if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
      res.json(pedido);
    } catch (error) {
      next(error);
    }
  });

  app.post('/pedidos', async (req, res, next) => {
    try {
      const { cliente, producto, cantidad } = req.body || {};
      if (typeof cliente !== 'string' || cliente.trim() === '' ||
          typeof producto !== 'string' || producto.trim() === '') {
        return res.status(400).json({ error: 'cliente y producto son obligatorios' });
      }
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ error: 'cantidad debe ser un número entero mayor que cero' });
      }
      const pedido = await repositorio.crear({ cliente: cliente.trim(), producto: producto.trim(), cantidad });
      res.status(201).json(pedido);
    } catch (error) {
      next(error);
    }
  });

  app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}

module.exports = { crearApp };
