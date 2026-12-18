// Public URL helpers. Values come from config.js via next.config.js `env` (inlined at build time).
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL; // full URL incl. basePath, e.g. https://test-dmo.dropmyorder.com/gj-cookies
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''; // '' or '/gj-cookies'
export const SITE_ORIGIN = new URL(SITE_URL).origin;

// Absolute URL for a route path ('/checkout') or a bundled asset src ('/gj-cookies/_next/static/media/...', already prefixed).
export const absolute = (path) => `${SITE_ORIGIN}${path}`;
export const pageUrl = (path = '') => `${SITE_URL}${path}`;

// Leave empty until the WhatsApp recipient is confirmed (international digits).
export const WHATSAPP_NUMBER = '';
export const productsPath = (id, bulk = false) =>
  '/products' + (id ? '/' + id : '') + (bulk ? '?mode=bulk' : '');

export const BULK_STEP = 10;
