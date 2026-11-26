
FROM node:22-bookworm-slim

WORKDIR /app

# Copiar dependencias
COPY Backend/package*.json ./

# Instalar dependencias de produccion
RUN npm ci --omit=dev

# Copiar backend
COPY Backend/ ./

# Copiar frontend
COPY Frontend/ /Frontend/

# Copiar scripts SQL de inicializacion
COPY DataBase/docker-init/ /DataBase/docker-init/

# Preparar permisos y directorios
RUN mkdir -p /Frontend/Imagenes/Productos \
    && chown -R node:node /app /Frontend

USER node

EXPOSE 3126

CMD ["npm", "start"]
