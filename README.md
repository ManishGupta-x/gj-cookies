# GuptaJees Cookies

Next.js App Router with a scrolling homepage and a product catalogue at `/products`.
Both pages share a basket for the current browser session.

## Run locally

```sh
npm ci
npm run dev
```

Open [the storefront](http://localhost:34200/gj-cookies). Use `npm run build` followed by `npm start` to run a production build.

## Where to edit

| File | Purpose |
| --- | --- |
| `lib/cookies.js` | Ordered catalogue, flavour descriptions, ingredients, pairings, colour choices and 3D shape seeds |
| `lib/texts.js` | Navigation, headings, loader phrases, product labels, order messages and page metadata |
| `lib/site.js` | WhatsApp recipient, bulk quantity increment and URL helpers |
| `lib/images.js` | Site illustrations and cookie asset paths |
| `lib/motion.js` | Loader and hero timing, mobile breakpoint and 3D pixel ratio caps |
| `app/styles/theme.css` | Colours, font families, corner radii and page gutter |
| `config.js` | Public URL and base path |

Leave `WHATSAPP_NUMBER` empty to keep draft copying enabled. With a recipient in international digits the form opens WhatsApp for review. It does not process payment or submit an order to a backend.

## Add a flavour

1. Add an entry to `COOKIES` with a unique lowercase ID. Keep existing IDs stable so saved baskets still work. The first entry opens the homepage. Use `tone: 'dark'` or `tone: 'dough'` for those colour treatments, or omit it for a light panel.
2. Supply `public/img/3d/cookie-<id>-<part>.webp` for each part. The renderer uses `top`, `top-m`, `bottom` and `height`. The homepage fallback reuses the round, top-down `top-m` texture. The product catalogue uses the angled `hero` photo. Add new ingredient drawings in `components/IngredientIcon.js` as needed.
3. Run `npm run build` and check the new flavour on both pages. Review the static social preview images and their alt text when the selection changes.

The optional offline generator `python scripts/textures.py "<path to INTERACTION>/gj-cookies-3d"` reads the source cutouts and textures. Keep web-sized files in `public` because the production server cannot run sharp.

## Rendering

`CookieCanvas` loads Three.js only on the homepage when WebGL2 is available. One cropped canvas follows the boxes defined by `Slot`. The renderer reuses measurements between scroll and resize events and pauses once the cookie fades into the illustrated plate at checkout. Without WebGL2 the slots animate still photos. Site animations also run with the operating system's reduced motion preference enabled.

## Deployment

Set `L_URL` in `config.js` before building. Forward the full base path to port 34200. For nginx use `proxy_pass http://127.0.0.1:34200;` without a trailing slash. Finish `npm ci` and `npm run build` successfully before restarting the production process.
