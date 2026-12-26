FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
RUN npm ci
COPY src ./src
COPY bin ./bin
COPY docs/data ./docs/data
RUN npm run build && npm prune --omit=dev
ENTRYPOINT ["node", "./bin/3dcghub-cc0-mcp.mjs"]
