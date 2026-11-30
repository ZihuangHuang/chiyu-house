import { defineConfig } from 'vite';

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

export default defineConfig({
  base: './',
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
  plugins: [classicScript()],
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
