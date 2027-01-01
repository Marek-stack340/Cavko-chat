FROM node:24-slim

WORKDIR /usr/src/app

# Install dependencies first for caching
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy source
COPY . ./

# Expose port used by Cloud Run
EXPOSE 3000

CMD ["node", "server.js"]
