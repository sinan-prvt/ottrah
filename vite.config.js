import { defineConfig } from 'vite';
import { writeFile, mkdir } from 'node:fs/promises';

const RULES = ["default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self' data:", "connect-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'self'"].join('; ');

// Dev only: the still-life studio (studio.html) posts its finished pictures here.
const stills = {
  name: 'save-stills', apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__still', (req, res) => {
      const name = new URL(req.url, 'http://x').searchParams.get('name') || '';
      const local = /^(localhost|127\.0\.0\.1):\d+$/.test(req.headers.host || '') && req.headers.origin === `http://${req.headers.host}`;
      if (req.method !== 'POST' || !local || !/^[a-z0-9-]+$/.test(name)) { res.statusCode = 400; return res.end('no'); }
      const parts = []; let size = 0;
      req.on('data', (c) => { size += c.length; if (size > 3e6) { res.statusCode = 413; res.end('too big'); req.destroy(); } else parts.push(c); });
      req.on('end', async () => {
        try {
          await mkdir('public/stills', { recursive: true });
          await writeFile(`public/stills/${name}.webp`, Buffer.concat(parts));
          res.end('ok');
        } catch { res.statusCode = 500; res.end('could not save'); }
      });
    });
  },
};

// The same headers are in public/_headers and public/.htaccess for real hosts.
const HEADERS = { 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()', 'Content-Security-Policy': "frame-ancestors 'none'" };

export default defineConfig({
  preview: { headers: HEADERS },
  base: './',
  build: { chunkSizeWarningLimit: 1200 },
  plugins: [stills, { name: 'site-rules', apply: 'build', transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: RULES }, injectTo: 'head-prepend' }] }],
});
