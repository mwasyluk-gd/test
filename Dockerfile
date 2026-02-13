### STAGE 1: Build ###
FROM node:22.12-alpine AS builder

COPY package.json ./
RUN true

COPY package-lock.json ./
RUN true

RUN npm set progress=false && npm config set depth 0 && npm cache clean --force

## Storing node modules on a separate layer will prevent unnecessary npm installs at each build
RUN npm ci && mkdir /vite-app && cp -R ./node_modules ./vite-app

WORKDIR /vite-app

COPY . .
RUN true

RUN rm -Rf /vite-app/.env.*

RUN npm run build

### STAGE 2: Setup ###
#https://hub.docker.com/_/nginx
FROM nginx:1.25-alpine

RUN apk update && apk upgrade
RUN apk add --update nginx
RUN rm -rf /var/cache/apk/* && rm -rf /tmp/* && rm -rf /etc/nginx/conf.d/*  && rm -rf /var/www/html/*

RUN adduser -D -g '' -G www-data www-data

## Remove default nginx website
RUN rm -rf /usr/share/nginx/html/*

## From 'builder' stage copy over the artifacts in dist folder to default nginx public folder
COPY --from=builder --chown=www-data:www-data /vite-app/dist /var/www/html/dist
RUN true

## Copy our default nginx config
COPY ./nginx/nginx.conf /etc/nginx/
COPY ./nginx/frontend.conf /etc/nginx/conf.d/
RUN true

EXPOSE 8080

CMD ["nginx"]
