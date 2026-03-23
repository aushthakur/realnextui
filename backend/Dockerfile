FROM public.ecr.aws/docker/library/node:16-alpine

WORKDIR /app

# Install build dependencies for native modules (if needed)
RUN apk add --no-cache python3 make g++

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy application source code
COPY . .

# Expose the API port
EXPOSE 5005

# Fix for SIGILL (Illegal Instruction) - "Nuclear Option"
ENV OPENSSL_ia32cap="0"

# Diagnostic check + Start command
CMD ["sh", "-c", "node diagnose.js && npm start"]
