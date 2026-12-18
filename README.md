# GuptaJees Shimlawale — website

Next.js 15 (App Router) and three.js. One long scrolling page, mainly for businesses (hotels, gyms, clinics, offices) and
also for families, built from the pitch deck and the Golden Bake design system. A DropMyOrder company; the G mark is
the same one used in DropMyOrder-NEXT.

## Run

```
npm install
npm run build
npm start          # http://localhost:34200/gj-cookies  (port 34200, all interfaces)
npm run dev        # same port, hot reload
```

Different port: `npm start -- -p 3000`.

## Deployment URL — `config.js`

`L_URL` is the one place the public URL lives (test: `https://test-dmo.dropmyorder.com/gj-cookies`).
The path part becomes the Next `basePath`, the origin feeds canonical / Open Graph / sitemap URLs.
**Edit it on the prod machine, then run `npm run build` again** — it is baked in at build time.

## Reverse proxy

The app answers only under its base path (`/gj-cookies`; plain `/` is a 404). The proxy must forward the prefix
**unchanged** to port 34200. For nginx that means `proxy_pass http://127.0.0.1:34200;` with no trailing path —
a trailing `/` strips the prefix and every page 404s.

## The 3D cookie

One WebGL canvas sits behind the whole page (`components/CookieCanvas.js` starts `components/three/scene.js`).
The cookie is built in code (`components/three/cookie.js`) and skinned with photo textures. In the hero it turns in
front of a giant word that cycles JOWAR, RAGI, COCONUT (`components/Hero.js`, the format of kvartobrenovac.rs), flipping
to each flavour; then it travels between **slots**: any element with `data-slot` (see `components/Slot.js`). A slot's box
on screen sets where and how big the cookie is, so CSS moves it per screen size; its data attributes set the flavour and
pose. Layers: section backgrounds, then giant type (`.back`), then the canvas, then text and controls (`.front`).
Site animations run even when the operating system requests reduced motion. Without WebGL, the slots animate cookie photos instead.

## Assets

Pages use the web-sized files in `public/img`, listed in `lib/images.js`; the 3D textures are in `public/img/3d`.
Don't `import` image files: that makes the build run `sharp`, which refuses to start on the server's older CPU.

The cookie textures, ingredient cut-outs and photos were made by Codex from the briefs in
`INTERACTION/interaction.md` (Phase 1 and Phase 2, 18 Dec 2026). The full-size originals stay in
`INTERACTION/gj-cookies-3d`; after redoing any of them, run:

```
python scripts/textures.py "<path to INTERACTION>/gj-cookies-3d"
```

The only logo is the G that DropMyOrder-NEXT uses for GuptaJees (its `public/assets/newlogo.png`), here as
`public/img/gj-mark.webp`; the favicon and app icons are made from it.

## Notes

- No health claims anywhere (the pitch: "We make no health claims, and we never will"). Say what is in the cookie.
  "Sweetened with jaggery" is true of jowar and ragi only; the coconut cookie has sugar.
- The order and trial forms have no backend: they open WhatsApp with the message written out. Contact details and the
  FSSAI number are in `lib/content.js`.
