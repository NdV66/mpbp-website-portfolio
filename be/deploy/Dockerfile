# The build context is be/dist: one bundled file, no node_modules.
# Build the bundle first (`npm --prefix be run build`).
FROM node:22-alpine
WORKDIR /app
COPY server.cjs ./
USER node
ENV NODE_ENV=production
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1:3001/api/health || exit 1
CMD ["node", "server.cjs"]
