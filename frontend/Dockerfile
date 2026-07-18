FROM node:24-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY index.html ./
COPY tsconfig*.json ./
COPY vite.config.ts ./
COPY tailwind.config.js ./
COPY postcss.config.js ./
COPY src ./src
ARG VITE_LEARNING_LANGUAGE=en-US
ENV VITE_LEARNING_LANGUAGE=$VITE_LEARNING_LANGUAGE
RUN npm run build

FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 3000
