# One Dockerfile for every app. Build with: --build-arg APP=<folder name under apps/>
FROM node:20-alpine AS build
ARG APP
WORKDIR /repo
COPY package*.json ./
COPY apps ./apps
COPY libs ./libs
RUN npm ci
RUN npm run build --workspace=@aadp/${APP} --if-present

FROM node:20-alpine AS runtime
ARG APP
ENV NODE_ENV=production APP=${APP}
WORKDIR /repo
COPY --from=build /repo /repo
USER node
CMD ["sh", "-c", "npm run start:prod --workspace=@aadp/${APP}"]
