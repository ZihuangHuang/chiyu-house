// Packs the production build into self-contained HTML files. Run after `vite build`:
//   node scripts/make-single.mjs
//   dist/chiyu-house.html  – one file to host anywhere (or open from disk on a desktop)
//   site/index.html        – the same file, ready to publish as a static website
//   .artifact/artifact.html – the same app as body content, for publishing as a Claude page
//
// The standalone files load the Google font without blocking. Google is unreachable in mainland
// China, so the page must render with system fonts (PingFang, HarmonyOS Sans, etc.) when it fails.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const assets = join(dist, 'assets');
const jsFile = readdirSync(assets).find((f) => f.endsWith('.js'));
const js = readFileSync(join(assets, jsFile), 'utf8').replace(/<\/script/gi, '<\\/script');
const cssFile = readdirSync(assets).find((f) => f.endsWith('.css'));
const css = cssFile ? readFileSync(join(assets, cssFile), 'utf8') : '';
const src = readFileSync(join(root, 'index.html'), 'utf8');
const app = src.slice(src.indexOf('<!--APP-->') + 10, src.indexOf('<!--/APP-->'));
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&display=swap';

// non-blocking font: if the request hangs or is blocked, the page still renders immediately
const fontAsync = `<link rel="preload" as="style" href="${FONT_URL}" onload="this.onload=null;this.rel='stylesheet'">`;
const icon = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#1b1916"/>' +
  '<rect x="14" y="8" width="36" height="48" rx="3" fill="none" stroke="#caa57a" stroke-width="2"/>' +
  '<text x="32" y="30" font-size="17" text-anchor="middle" fill="#caa57a" font-family="PingFang SC,Noto Sans SC,sans-serif">赤</text>' +
  '<text x="32" y="50" font-size="17" text-anchor="middle" fill="#caa57a" font-family="PingFang SC,Noto Sans SC,sans-serif">屿</text></svg>');

const full = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1b1916">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="赤屿老宅改造 · 三维互动模型 / Chiyu House renovation · interactive 3D model">
<title>赤屿老宅 · Chiyu House</title>
<link rel="icon" href="${icon}">
${fontAsync}
<style>${css}</style>
</head>
<body>
${app}
<script>${js}</script>
</body>
</html>
`;
writeFileSync(join(dist, 'chiyu-house.html'), full);
const site = join(root, 'site');
mkdirSync(site, { recursive: true });
writeFileSync(join(site, 'index.html'), full);
writeFileSync(join(site, '.nojekyll'), '');
writeFileSync(join(site, 'robots.txt'), 'User-agent: *\nDisallow: /\n');

const page = `<title>Chiyu House</title>
<link rel="stylesheet" href="${FONT_URL}">
<style>html,body{height:100%;margin:0}${css}</style>
${app}
<script>${js}</script>
`;
mkdirSync(join(root, '.artifact'), { recursive: true });
writeFileSync(join(root, '.artifact', 'artifact.html'), page);
console.log(`wrote dist/chiyu-house.html and site/index.html (${(full.length / 1024).toFixed(0)} KB), .artifact/artifact.html`);
