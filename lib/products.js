// Catalog + money helpers. Ported from the design's store.js (prices in ₹).
export const PRODUCTS = [
  { id: 'classic-oats',   name: 'Classic Oats',   accent: '#D9A441', tagline: 'The original. Slow-baked whole oats, nothing to hide.',        price: 249, badge: 'Bestseller' },
  { id: 'multigrain',     name: 'Multigrain',     accent: '#A9803F', tagline: 'Seven grains in quiet harmony. Dense, honest, satisfying.',    price: 249, badge: null },
  { id: 'chocolate-chip', name: 'Chocolate Chip', accent: '#6B4226', tagline: 'Dark couverture chips folded into golden oat dough.',          price: 279, badge: null },
  { id: 'almond-delight', name: 'Almond Delight', accent: '#C98A5B', tagline: 'Toasted almond slivers in every considered bite.',             price: 299, badge: null },
  { id: 'coconut-crunch', name: 'Coconut Crunch', accent: '#B5A642', tagline: 'Sun-dried coconut flakes, crisped to a whisper.',              price: 269, badge: null },
  { id: 'jaggery',        name: 'Jaggery',        accent: '#9C5A2D', tagline: 'Sweetened only with Himachali jaggery. No refined sugar.',     price: 259, badge: 'No refined sugar' },
  { id: 'honey-oats',     name: 'Honey & Oats',   accent: '#D98E2B', tagline: 'Wild mountain honey, gently warmed into the dough.',           price: 279, badge: null },
  { id: 'dry-fruit',      name: 'Dry Fruit',      accent: '#8A5A44', tagline: 'Cashew, raisin and fig. Our most generous recipe.',            price: 329, badge: 'Premium' },
];

// Filter chips (from the mobile design). `key` matches a product badge.
export const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'Bestseller', label: 'Bestsellers' },
  { key: 'No refined sugar', label: 'No refined sugar' },
  { key: 'Premium', label: 'Premium' },
];

export const FREE_DELIVERY_AT = 499; // ₹ — free delivery at or above this subtotal (from the design's checkout)
export const DELIVERY_FEE = 49;

// Every flavour reuses the box render until real per-flavour photography exists.
// Static import: Next hashes it, knows its size, and prefixes basePath for us.
export { default as BOX } from '@/assets/box.png';

export const getProduct = (id) => PRODUCTS.find((p) => p.id === id);
export const inr = (n) => '₹' + n.toLocaleString('en-IN');
export const deliveryFor = (subtotal) => (subtotal >= FREE_DELIVERY_AT ? 0 : DELIVERY_FEE);
