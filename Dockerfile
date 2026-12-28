FROM node:20-alpine

WORKDIR /app

# Install server and client dependencies
COPY package.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/
RUN npm --prefix server install --omit=dev && npm --prefix client install

# Copy source and build frontend
COPY . .
RUN npm --prefix client run build

ENV NODE_ENV=production
ENV PORT=4000

EXPOSE 4000

CMD ["npm", "start"]
