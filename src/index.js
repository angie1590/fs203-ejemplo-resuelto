const pool = require('./db');
const { crearApp } = require('./app');
const { repositorioEnMemoria, repositorioPostgres } = require('./repositorio');

const PORT = Number(process.env.PORT) || 3000;
const repositorio = pool ? repositorioPostgres(pool) : repositorioEnMemoria();

async function iniciar() {
  try {
    await repositorio.iniciar();
  } catch (error) {
    // La API arranca igual; /salud informará el problema de conexión.
    console.error('No se pudo preparar la base de datos:', error.message);
  }
  // 0.0.0.0 y no 127.0.0.1: dentro de un contenedor, 127.0.0.1 solo acepta conexiones del propio contenedor.
  crearApp(repositorio).listen(PORT, '0.0.0.0', () => {
    console.log(`API de pedidos escuchando en el puerto ${PORT} (almacenamiento: ${repositorio.tipo})`);
  });
}

iniciar();
