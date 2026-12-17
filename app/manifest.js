import { BASE_PATH } from '@/lib/site';

// Installable web app (home-screen icon = the G mark). Paths are prefixed with basePath by hand: Next doesn't do it here.
export default function manifest() {
  return {
    id: `${BASE_PATH}/`,
    name: 'GuptaJees Shimlawale',
    short_name: 'GuptaJees',
    description: 'Premium health cookies from Shimla, baked fresh to order.',
    start_url: `${BASE_PATH}/`,
    scope: `${BASE_PATH}/`,
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FFF3E0',
    theme_color: '#C75B39',
    icons: [
      { src: `${BASE_PATH}/icons/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: `${BASE_PATH}/icons/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: `${BASE_PATH}/icons/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
