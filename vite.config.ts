import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import httpProxy from 'http-proxy';

const { createProxyServer } = httpProxy;

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'dynamic-proxy',
      configureServer(server) {
        const proxy = createProxyServer({ changeOrigin: true, secure: false });

        server.middlewares.use(async (req, res, next) => {
          if (!req.url?.startsWith('/proxy')) return next();

          try {
            const fullUrl = new URL(req.url, 'http://localhost');
            const target = fullUrl.searchParams.get('url');
            if (!target) {
              res.statusCode = 400;
              return res.end('Missing ?url param');
            }

            const targetUrl = new URL(target);
            console.log(`[vite-proxy] ${req.method} → ${targetUrl.href}`);

            // Reescribimos req.url antes de enviar al proxy
            req.url = targetUrl.pathname + targetUrl.search;

            proxy.web(req, res, {
              target: `${targetUrl.protocol}//${targetUrl.host}`,
              changeOrigin: true,
              secure: false,
              headers: { host: targetUrl.host },
            });
          } catch (err) {
            console.error('[vite-proxy:error]', err);
            res.statusCode = 502;
            res.end('Bad proxy request');
          }
        });
      },
    },
  ],
  server: {
    port: 5173,
  },
  esbuild: {
    target: 'esnext',
  },
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
