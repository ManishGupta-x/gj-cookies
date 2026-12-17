// Deployment config — same pattern as DropMyOrder-NEXT/config.js.
//
// L_URL is the public URL of this site. next.config.js derives basePath from its path,
// so the test host serves the app under /gj-cookies and a root domain needs no basePath.
// basePath is baked in at build time: after editing L_URL, run `npm run build` again.
//
//   test:  'https://test-dmo.dropmyorder.com/gj-cookies'   -> basePath '/gj-cookies'
//   prod:  e.g. 'https://<your-domain>'                    -> basePath ''
//
// The server listens on port 34200 by default (see the dev/start scripts in package.json).
const L_URL = 'https://test-dmo.dropmyorder.com/gj-cookies';

const { origin: SITE_ORIGIN, pathname } = new URL(L_URL);
const BASE_PATH = pathname.replace(/\/+$/, ''); // '' | '/gj-cookies'

module.exports = { L_URL, SITE_ORIGIN, BASE_PATH };
