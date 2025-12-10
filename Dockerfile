FROM node:18-alpine

# set working directory
WORKDIR /usr/src/app

# Install Chromium untuk Puppeteer
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont

# Set environment variable agar Puppeteer pakai Chromium yang sudah diinstall
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# copy only package files first
COPY package*.json ./

# Install dependencies saat build (bukan saat runtime)
RUN npm ci --only=production

# copy app source
COPY . .

ENV NODE_ENV=production

# Cloud Run will set the PORT environment variable
# App will listen on the port provided by Cloud Run (typically 8080)
EXPOSE 8080

# start the app using the express generated entrypoint
CMD ["node", "./bin/www"]
