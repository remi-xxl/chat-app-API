FROM node:20-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy package files first
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy all project files
COPY . .

# Build the app
RUN npm run build

# Expose API port
EXPOSE 6666

# Run NestJS in dev mode (change to start:prod later)
CMD ["npm", "run", "start:dev"]
