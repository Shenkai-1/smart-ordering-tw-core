# Use ARM-based Node.js image compatible with M1 architecture
FROM node:18

# Set working directory inside the container
WORKDIR /app

# Copy package manifests
COPY package.json package-lock.json ./

# Install dependencies and rebuild TensorFlow.js bindings
RUN npm install && npm rebuild @tensorflow/tfjs-node --build-from-source --verbose

# Copy application source code
COPY ./src ./src

# Command to run the server
CMD ["node", "./src/server.js"]