# dist/ is already built and has no dependencies, so the image only copies it.
FROM node:24-slim
WORKDIR /app
COPY package.json ./
COPY dist ./dist
ENV HOST=0.0.0.0 DATA_DIR=/data
RUN mkdir /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 4100
HEALTHCHECK CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||4100)+'/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node","--disable-warning=ExperimentalWarning","dist/server.mjs"]
