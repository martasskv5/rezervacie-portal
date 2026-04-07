# Copy to rezervacie-portal/Dockerfile
FROM nginx:1.29-alpine

COPY docker/nginx/spa.conf /etc/nginx/conf.d/default.conf
COPY dist/rezervacie-portal/browser/ /usr/share/nginx/html/

EXPOSE 8080
