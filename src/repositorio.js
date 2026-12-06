// Dos formas de guardar los pedidos:
// - en memoria, cuando no hay base de datos (pruebas automatizadas o despliegue sin base);
// - en PostgreSQL, cuando existe la variable DATABASE_URL.

function repositorioEnMemoria() {
  const pedidos = [];
  let siguienteId = 1;
  return {
    tipo: 'memoria',
    async iniciar() {},
    async listar() {
      return pedidos;
    },
    async obtener(id) {
      return pedidos.find((p) => p.id === id) || null;
    },
    async crear({ cliente, producto, cantidad }) {
      const pedido = { id: siguienteId++, cliente, producto, cantidad, creado: new Date().toISOString() };
      pedidos.push(pedido);
      return pedido;
    },
    async comprobar() {
      return 'no configurada';
    },
  };
}

function repositorioPostgres(pool) {
  return {
    tipo: 'postgres',
    async iniciar() {
      await pool.query(`CREATE TABLE IF NOT EXISTS pedidos (
        id SERIAL PRIMARY KEY,
        cliente TEXT NOT NULL,
        producto TEXT NOT NULL,
        cantidad INTEGER NOT NULL CHECK (cantidad > 0),
        creado TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
    },
    async listar() {
      const { rows } = await pool.query('SELECT * FROM pedidos ORDER BY id');
      return rows;
    },
    async obtener(id) {
      const { rows } = await pool.query('SELECT * FROM pedidos WHERE id = $1', [id]);
      return rows[0] || null;
    },
    async crear({ cliente, producto, cantidad }) {
      const { rows } = await pool.query(
        'INSERT INTO pedidos (cliente, producto, cantidad) VALUES ($1, $2, $3) RETURNING *',
        [cliente, producto, cantidad]
      );
      return rows[0];
    },
    async comprobar() {
      await pool.query('SELECT 1');
      return 'conectada';
    },
  };
}

module.exports = { repositorioEnMemoria, repositorioPostgres };
