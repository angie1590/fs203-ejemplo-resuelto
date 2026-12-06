# API de pedidos · Tecnologías Cloud y DevOps (FS203)

Repositorio plantilla de la asignatura **Tecnologías Cloud y DevOps (FS203)**, Universidad Católica de Cuenca.
Contiene una API REST sencilla en Node.js (Express) que se usa en los laboratorios y en la práctica integradora.

> Este repositorio **no** incluye Dockerfile, docker-compose.yml ni workflows de GitHub Actions: construirlos es
> parte de su trabajo, siguiendo los módulos de los Bloques 1 y 2.

## Cómo empezar

1. Seleccione **Use this template → Create a new repository**, con visibilidad **pública** y en su cuenta personal.
2. En su repositorio, seleccione **Code → Codespaces → Create codespace on main**.
3. En la terminal del codespace:

```bash
npm install
npm test     # ejecuta las pruebas automatizadas
npm start    # inicia la API en el puerto 3000
```

4. En otra terminal, compruebe la API:

```bash
curl http://localhost:3000/salud
```

## Rutas de la API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/salud` | Estado de la API, versión y estado de la base de datos |
| GET | `/pedidos` | Lista de pedidos |
| GET | `/pedidos/:id` | Un pedido por su identificador |
| POST | `/pedidos` | Crea un pedido. Cuerpo JSON: `{"cliente": "Ana", "producto": "Pizza", "cantidad": 2}` |

Ejemplo para crear un pedido:

```bash
curl -X POST http://localhost:3000/pedidos \
  -H "Content-Type: application/json" \
  -d '{"cliente": "Ana", "producto": "Pizza", "cantidad": 2}'
```

## Configuración

La API se configura **solo con variables de entorno** (tercer factor de The Twelve-Factor App):

| Variable | Uso | Valor por defecto |
|---|---|---|
| `PORT` | Puerto en el que escucha la API | `3000` |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL, por ejemplo `postgres://pedidos:clave@db:5432/pedidos` | Sin valor |

- **Con `DATABASE_URL`:** los pedidos se guardan en PostgreSQL (la tabla se crea automáticamente) y `/salud`
  informa `"baseDatos": "conectada"`. Si no hay conexión, `/salud` responde con el código 503.
- **Sin `DATABASE_URL`:** los pedidos se guardan en memoria (se pierden al reiniciar) y `/salud` informa
  `"baseDatos": "no configurada"`. Así funcionan las pruebas automatizadas y un despliegue sin base de datos.

Nunca escriba contraseñas en el código ni en archivos versionados. Use un archivo `.env` (ya está en `.gitignore`)
y documente las variables en un `.env.example` sin valores reales.

## Estructura

```
src/
  index.js        Punto de entrada: elige el almacenamiento e inicia el servidor en 0.0.0.0
  app.js          Rutas de la API
  repositorio.js  Almacenamiento en memoria o en PostgreSQL
  db.js           Conexión a PostgreSQL a partir de DATABASE_URL
test/
  pedidos.test.js Pruebas automatizadas (node --test), no requieren base de datos
```

## Comandos útiles

| Comando | Para qué sirve |
|---|---|
| `npm ci` | Instala exactamente las versiones de `package-lock.json` (el que usa el pipeline) |
| `npm test` | Ejecuta las pruebas automatizadas |
| `npm start` | Inicia la API |
| `npm run dev` | Inicia la API y la reinicia al cambiar el código (nodemon) |

Al terminar de trabajar, detenga el codespace desde github.com/codespaces para no consumir la cuota gratuita.
