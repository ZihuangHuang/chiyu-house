# Chiyu House · 赤屿 — interactive renovation model

An interactive 3D model of the family-house renovation. It is built with Three.js from the drawings
in `赤屿.pdf`: p.1 is the site and the original outlines, pp.2–4 are the proposed plans.
All geometry, materials and textures are generated in code. There are no image or model files,
so the app is small (≈190 KB gzipped) and works offline.

## Run it

You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

Vite prints two addresses:

- **Local:** `http://localhost:5173`, for this computer.
- **Network:** for example `http://192.168.1.23:5173`. Open this on your **phone** while it is on the
  same Wi-Fi. If the phone can't connect, allow Node through the computer's firewall.

For an optimised build:

```bash
npm run build
npm run preview
```

The preview server also prints a Network address for phones, on port 4173.

To build one self-contained file:

```bash
npm run build:single
```

This writes `dist/chiyu-house.html` and a ready-to-upload `site/` folder. Upload either to any
static host and open the link on any device. On a desktop you can also double-click the HTML file
to open it in Chrome, Edge or Safari. The live site offers the same file under Notes (说明) → offline copy.

**Opening a saved copy from disk.** Browsers won't run module scripts on pages opened as files
(`file://`), and a page built that way hangs on "Preparing materials…". This build avoids that:
- `dist/chiyu-house.html` is one file with everything inside, so it opens anywhere on a computer.
- `dist/index.html` works when its `assets` folder stays beside it.
- A copy made with the browser's "Save Page As → Webpage, Complete" also opens.

Two things still don't work. The repo's top-level `index.html` is the source and needs
`npm run dev`. Phones don't run 3D pages opened as files (iOS Files, WeChat file preview), so
send the web link instead.

The site has no server code and no accounts, and it doesn't depend on Claude. Everything it needs
is in the build. The only outside request is an optional web font, which loads without blocking.
If it can't be reached (Google is blocked in mainland China), the page uses the system fonts.

## Deploy

The build output is a plain static site in `dist/`: build command `npm run build`, output
folder `dist`, Node 18 or newer. Config files for each host are in the repo.

**GitHub Pages (set up).** Every push to `main` runs `.github/workflows/deploy-pages.yml`, which
builds and publishes the site. To set it up in a fresh copy, go to Settings → Pages → Source and
choose "GitHub Actions".

**Vercel.** Go to vercel.com → Add New → Project → import this GitHub repo. `vercel.json` sets
the build and caching. Or, from this folder, run:

```bash
npx vercel --prod
```

**Netlify.** Go to app.netlify.com → Add new site → Import from Git → pick this repo.
`netlify.toml` sets the build. Or drag the `dist` folder onto app.netlify.com/drop, or run:

```bash
npx netlify-cli deploy --prod --dir dist
```

**Cloudflare Pages.** Go to dash.cloudflare.com → Workers & Pages → Create → Pages → connect this
repo. Use the framework preset "Vite", build command `npm run build` and output `dist`. Or run:

```bash
npm run build
```

```bash
npx wrangler pages deploy dist
```

Caching and security headers are in `public/_headers` (Netlify and Cloudflare) and `vercel.json`.
Assets have content-hashed names, so they are cached for a year and updates still appear at once.
Search engines are asked not to index the site (`robots.txt` and `noindex`), because it shows the
layout of a private home. Anyone who has the link can still open it.

**Installable app on other hosts.** Nothing extra is needed. The manifest, icons and service
worker are part of the build, and every host above serves them over HTTPS, which installing
requires.

**Mainland China.** `github.io` and `netlify.app` usually open there, though sometimes slowly.
`vercel.app` and `pages.dev` are often blocked. For reliable access inside China, use a custom
domain on a mainland host (Alibaba Cloud OSS or Tencent Cloud COS static hosting), which needs an
ICP licence.

## Install on a phone (web app)

The site is an installable web app (PWA). On a phone it opens full screen from its own home-screen
icon and works offline once it has loaded.

**iPhone / iPad:**
1. Open https://zihuanghuang.github.io/chiyu-house/ in **Safari**. Chrome and Edge on iOS 16.4+
   also work. Inside WeChat, tap ··· first, then "Open in Safari"; WeChat's own browser can't
   install apps.
2. Tap the **Share** button, then **Add to Home Screen**, then **Add**.
3. Open **赤屿老宅** from the home screen.

**Android:** in Chrome, tap the "Install" banner the app shows, or menu ⋮ → **Install app**.

**Desktop Chrome / Edge:** use the install icon in the address bar. Safari on macOS has File →
Add to Dock.

On phones the app shows a short install tip with the right steps for the browser. Closing it hides
it for 14 days.

**How offline and updates work.** At build time, `vite.config.js` generates `dist/sw.js`, a
service worker. It stores the app (about 0.9 MB) on the device on first visit. When online, the
page is fetched fresh, so a new deploy shows up the next time the app is opened. When offline, the
stored copy opens. iPhone keeps home-screen apps' storage; Safari may clear a site's storage after
weeks without a visit, and it is downloaded again on the next visit.

**App icon.** The design is in `scripts/icon.svg`. Run `sh scripts/make-icons.sh` (uses Chrome on
macOS) to regenerate the PNGs in `public/icons/`. `public/manifest.webmanifest` sets the name,
colours and standalone display.

## Security and data

- **No keys, no accounts, no server.** The app is static files. It doesn't call any API, so there
  are no keys to protect. A scan of the repo found no secrets or tokens committed.
- **No personal data leaves the device.** Two preferences are kept in the browser's local storage:
  the interface language, and when the install tip was closed.
- **Locked down by default.** The hosted page carries a Content Security Policy, added at build in
  `vite.config.js`. Only the site's own scripts can run, and nothing can be sent to other servers.
  Netlify, Cloudflare and Vercel also get extra headers from `public/_headers` and `vercel.json`,
  which turn off camera, microphone and location.
- **Privacy of the design.** Anyone with the link can open the model. Search engines are asked not
  to index it. If that's not private enough, use a host with password protection (Cloudflare
  Access is free for up to 50 users), or Netlify's paid password protection.

## Language · 语言

The interface is in English or Chinese. Switch with **EN / 中文** in the top bar. The app opens in
Chinese when the device language is Chinese, and it remembers the last choice. To send a link that
always opens in Chinese, add `#zh` to the end of it (`#en` for English). In Chinese mode, room
labels, the walk menu and the design notes are Chinese only. In English mode, labels keep a small
Chinese name underneath.

## What you can do

| Tool | Desktop | Phone / tablet |
|---|---|---|
| Orbit | drag to rotate · right-drag to pan · scroll to zoom | drag · two-finger pan · pinch |
| Walk | click and drag (or pointer lock) to look · WASD / arrows · Shift to run · Esc | left-thumb pad to move · drag elsewhere to look |
| Floors | left rail, or keys `0` `1` `2` `3` `4` `b` `m` | left rail |
| Section | Long (N–S), Cross (E–W) or Plan cut, with a slider and Flip | same |
| Roof | show or hide the pavilion roof | same |
| Existing / Renovated | top-right switch | same |
| Light | time of day from 05:30 to 21:00 (night turns on interior lighting) · ambient occlusion | same (AO is off by default) |
| Views | aerial, courtyard, street corner, south elevation, plan, main hall, roof terrace, north lantern | same, recomposed for an upright screen |

When you pick a single floor, the house is cut about 2.5 m above that floor, like a plan model, and its
rooms are labelled. In walk mode, the **Go to** menu jumps you to any room.

Rendering adapts to the device. Phones get smaller textures and shadow maps and no AO. The
resolution drops automatically if frames get slow. Frames are drawn only when something changes,
which saves battery. Add `?q=low`, `?q=mid` or `?q=high` to the URL to force a quality tier.

## How the drawings were read

- **Grid:** X axes 0 · 4.5 · 8.9 · 12.3 m (4500 · 4400 · 3400). The south-west wing steps out to
  −0.3 (4800 bay). Z axes 0 · 3.4 · 6.1 · 12.6 m (3400 · 2700 · 6500). Balconies and the porch add 2.1 m to the south.
- **Levels (from the plans):** B1 −3.20 · garage −1.60 · stair landing −1.50 · 1F ±0.00 ·
  mezzanine +1.50 · 2F +4.50 · 3F +8.00 · roof +11.50.
- **Rooms:** walls, doors, windows and fixtures follow the plans. Positions were measured off a
  metric grid laid over each page at 1:100.

## Assumptions (please check)

1. **North.** The PDF has no north arrow. The top of pp.2–4 is taken as north, so the porch faces south. This drives the sun path, which is modelled for latitude 25.5° N in early November.
2. **Datum.** The yard spot level 15.966 = −1.600, so ±0.000 ≈ 17.57 m. Ground and roads are modelled flat at −1.60 and about −1.56.
3. **Existing house.** Only the outline, the enclosure wall and the site are documented (p.1). The "Existing" view is a **massing study**. It uses the exact original outline, including the slanted west wall, but its heights, openings, finishes and the rooftop stair housing are assumed, and its interior is not modelled. Turn on "Show original outline" in Views to overlay the red dashed outline from p.1 on the new design.
4. **Walls.** Exterior walls are 200 mm on the grid, with 100 mm to the outer face as dimensioned. Interior partitions are 100–200 mm. Floor slabs are 150–300 mm.
5. **Stair.** Three runs wrap the lift (west ↑, north →, east ↓). Landings at −1.50 (garage), +1.50 (mezzanine) and +3.00 fit the levels on the plans. Riser heights are about 165–190 mm.
6. **Double-height hall.** The 2F 上空 makes the 堂屋 and living room one 7.75 m space under the 3F floor. The gallery edge follows the curve drawn on 2F.
7. **Porch light well.** The B1 plan shows windows behind the porch. A 0.55 m light well with a walkable bronze grating keeps them working.
8. **Stair-hall glazing.** The north windows of the stair hall line up on every floor, so they are drawn as one continuous lantern of glass behind bronze fins.
9. **Room interpretations.** The 3F east room labelled 客厅 is drawn with a bed, so it is shown as a guest bedroom. The mezzanine WC door is moved to the tea-counter side because the armchairs block the drawn position. The cars are compact (4.15 m) so they fit the 4.3 m garage depth with the door closed.
10. **Landscape and materials.** The courtyard (reflecting pool, pine, osmanthus, bamboo screen, moss garden), the boundary-wall design, the furniture, the materials and the roof-pavilion form are design proposals.
11. **Structure.** The void, the enlarged openings, the light well and the roof pavilion are **conceptual**. A structural engineer must verify them.

## Project layout

```
src/
  main.js                 app, UI wiring, camera, sections, floors, render loop
  core/textures.js        procedural textures (travertine, basalt, oak, walnut, marble, ink painting…)
  core/materials.js       material library, section "poché", clipping planes, night emissives
  core/builder.js         geometry builder: merges by floor and material for few draw calls
  core/walls.js           walls with windows, doors, sliding doors, glass rails
  model/proposed.js       renovated house, floor by floor (shell, slabs, stair, rooms, roof)
  model/furniture.js      furniture, fixtures, trees
  model/stairs.js         parametric stair flights and landings
  model/site.js           site, roads, neighbours, courtyard, existing house and walls
  scene/environment.js    sky, sun path, image-based lighting, night lights
  scene/walk.js           first-person walking with collisions and stairs
```
