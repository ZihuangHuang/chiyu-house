import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

// Browsers block ES-module scripts and `crossorigin` stylesheets on pages opened from disk
// (file://), so a saved or downloaded copy would hang on the loading screen. The single app
// chunk is wrapped in a function and loaded as a plain <script defer>, with a plain stylesheet
// link, so the built page also works when opened straight from a folder.
function classicScript() {
  return {
    name: 'classic-script',
    apply: 'build',
    enforce: 'post',
    renderChunk(code, chunk) {
      if (!chunk.isEntry) return null;
      if (/\bimport\.meta\b|^\s*(import|export)\s/m.test(code)) this.error('entry chunk still has module syntax');
      return { code: '(function(){"use strict";\n' + code + '\n})();\n', map: null };
    },
    transformIndexHtml(html) {
      return html
        .replace(/<script type="module" crossorigin src=/g, '<script defer src=')
        .replace(/<link rel="stylesheet" crossorigin href=/g, '<link rel="stylesheet" href=')
        .replace(/<link rel="modulepreload"[^>]*>\s*/g, '');
    },
  };
}

// Content Security Policy for the hosted build: only this site's own files may run. The site
// has no API keys, accounts or forms; the only outside request is the optional web font.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');
function securityPolicy() {
  return {
    name: 'security-policy',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n  <meta http-equiv="Content-Security-Policy" content="${CSP}" />`);
    },
  };
}

// Service worker for the installable app: precaches the whole build (≈0.9 MB) so the home-screen
// app opens offline. Pages are fetched network-first (updates arrive on the next launch); hashed
// assets are cache-first.
function serviceWorker() {
  let outDir = 'dist';
  return {
    name: 'service-worker',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir; },
    closeBundle() {
      const files = [];
      const walk = (d) => {
        for (const f of readdirSync(d)) {
          const p = join(d, f);
          if (statSync(p).isDirectory()) walk(p);
          else files.push(relative(outDir, p).split(sep).join('/'));
        }
      };
      walk(outDir);
      const skip = new Set(['sw.js', '_headers', 'robots.txt', 'chiyu-house.html']);
      const precache = files.filter((f) => !skip.has(f)).sort();
      const hash = createHash('sha256');
      for (const f of precache) hash.update(f).update(readFileSync(join(outDir, f)));
      const version = hash.digest('hex').slice(0, 12);
      const list = precache.map((f) => `  './${f}',`).join('\n');
      writeFileSync(join(outDir, 'sw.js'), `// Generated at build time. Cache version ${version}.
const CACHE = 'chiyu-${version}';
const PRECACHE = [
${list}
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('chiyu-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // e.g. the optional web font
  const scope = new URL(self.registration.scope);
  const isAppPage = req.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === scope.pathname + 'index.html');
  if (isAppPage) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  event.respondWith(caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then((hit) => hit || fetch(req)));
});
`);
    },
  };
}

export default defineConfig({
  base: './',
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
  plugins: [classicScript(), securityPolicy(), serviceWorker()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2000,
    modulePreload: false,
    rollupOptions: {
      output: {
        // content-hashed names so hosts can cache assets forever and updates still show up
        entryFileNames: 'assets/app-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
        inlineDynamicImports: true,
      },
    },
  },
});
