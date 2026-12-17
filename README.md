# GuptaJees Shimlawale — storefront

Next.js 15 (App Router). A DropMyOrder company; the G mark is the same one used in DropMyOrder-NEXT.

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

## Assets

Pages use the web-sized files in `public/img`, listed in `lib/images.js`. Don't `import` image files: that makes the build
run `sharp`, which refuses to start on the server's older CPU. `assets/` holds the full-size originals (not served).

- `hero-kitchen` — hero banner (from `Untitled Design.png`).
- `mascot-perch` / `mascot-wave` — animated cookie character with real transparency, cut out of
  `Moving .mp4` and `Cookie guy.mp4`; `*-still.webp` are the single frames shown under `prefers-reduced-motion`.
  Placed by `components/Mascot.js` (standing in for the "o" of "cookies" in the hero, waving beside section headings).
- `logo-mark` — the G, also used for the favicon / app icons.

## Notes

- Checkout is a demo: nothing is charged. Orders and the cart live in the browser (`localStorage`); card / UPI details are never stored.
