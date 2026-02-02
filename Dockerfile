FROM node:20-alpine

WORKDIR /app

# Install build deps
RUN apk add --no-cache python3 make g++ git

# Install workspace dependencies with minimal context to leverage caching
COPY package.json yarn.lock ./
COPY packages/grapesjs-react/package.json ./packages/grapesjs-react/package.json
COPY packages/grapesjs-react-app-18/package.json ./packages/grapesjs-react-app-18/package.json

RUN yarn install

# Copy the full repo and build core + app-18
COPY . .

RUN npx prisma generate && \
    npx prisma db push
    
RUN yarn workspace @grapesjs/react run build \
  && yarn workspace @grapesjs/react-app-18 run build

# Create non-root user and ensure app directories are writable
RUN adduser -D -u 1001 -h /home/live2ai live2ai \
  && mkdir -p /app/uploads /app/extracted /app/public \
  && chown -R 1001:1001 /app

# Stay in /app where the project lives and drop privileges
WORKDIR /app
USER live2ai

# Expose ports
EXPOSE 3000
EXPOSE 3002

# Run server.js (port 3002) and serve built app-18 (port 3000)
# Note: uses npx to avoid global installs
CMD sh -c "node server.js & npx serve -s packages/grapesjs-react-app-18/dist -l 3000"


