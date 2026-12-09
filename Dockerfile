# syntax=docker/dockerfile:1.7

FROM node:24.12.0-alpine3.22 AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# These are public Vite build-time settings. Never pass private credentials here.
ARG VITE_API_URL=
ARG VITE_SENTRY_DSN=
ARG VITE_SENTRY_ENVIRONMENT=production
ARG VITE_APP_RELEASE=
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_SENTRY_DSN=${VITE_SENTRY_DSN}
ENV VITE_SENTRY_ENVIRONMENT=${VITE_SENTRY_ENVIRONMENT}
ENV VITE_APP_RELEASE=${VITE_APP_RELEASE}
ENV SENTRY_UPLOAD_SOURCEMAPS=false

RUN npm run build \
    && if find dist -type f -name '*.map' -print -quit | grep -q .; then \
         echo "Source maps must not be shipped in the public frontend image." >&2; exit 1; \
       fi

FROM nginx:1.29.3-alpine AS runtime

RUN rm -f /etc/nginx/conf.d/default.conf \
    && sed -i 's#pid /var/run/nginx.pid;#pid /tmp/nginx.pid;#' /etc/nginx/nginx.conf \
    && mkdir -p /tmp/client_temp /tmp/proxy_temp /tmp/fastcgi_temp /tmp/uwsgi_temp /tmp/scgi_temp \
    && chown -R nginx:nginx /tmp /var/cache/nginx /usr/share/nginx/html

COPY --from=build --chown=nginx:nginx /app/dist/ /usr/share/nginx/html/
COPY --chown=nginx:nginx docker/nginx.conf /etc/nginx/conf.d/default.conf

USER nginx
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
