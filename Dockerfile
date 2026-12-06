# Imagen base oficial, con versión fija y variante ligera
FROM node:24-alpine

WORKDIR /app

# 1) Copiar primero solo los archivos de dependencias
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# 2) Copiar después el código fuente
COPY src ./src

ENV PORT=3000
EXPOSE 3000

# Ejecutar con un usuario sin privilegios de administrador
USER node

CMD ["node", "src/index.js"]
