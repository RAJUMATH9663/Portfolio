import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Inline the entry stylesheet into index.html so the first paint never waits for
// a separate CSS request (it is ~11 KB gzipped). Section styles stay in their
// own lazily loaded files.
function inlineEntryCss(): Plugin {
  return {
    name: 'inline-entry-css',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle;
        if (!bundle) return html;
        return html.replace(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/g, (tag, file) => {
          const asset = bundle[file];
          if (!asset || asset.type !== 'asset') return tag;
          return `<style>${String(asset.source)}</style>`;
        });
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), inlineEntryCss()],
  build: {
    rollupOptions: {
      output: {
        // Icons are left out on purpose: each lazy section then loads only its own.
        manualChunks: {
          react: ['react', 'react-dom'],
        },
      },
    },
  },
  server: {
    port: process.env.PORT ? Number(process.env.PORT) : 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        configure: (proxy) => {
          proxy.on('error', (_err, req, res) => {
            if (!res || res.headersSent || !('writeHead' in res)) return;
            if (req.url?.startsWith('/api/visits')) {
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end('{"visits":null}');
              return;
            }
            res.writeHead(503, { 'Content-Type': 'application/json' });
            res.end('{"error":"API offline"}');
          });
        },
      },
    },
  },
});
