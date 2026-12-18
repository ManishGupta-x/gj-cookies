import { COOKIE_NAMES } from './cookies';
import { BULK_STEP } from './site';

export const BRAND = 'GuptaJees';
export const PRODUCT = 'Cookies';
export const SITE_NAME = BRAND + ' ' + PRODUCT;
export const COMPANY = BRAND + ' Shimlawale';
const flavours = type => new Intl.ListFormat('en-IN', { type }).format(COOKIE_NAMES);

export const META = {
  title: SITE_NAME + ' | Baked in Shimla',
  description: SITE_NAME + '. ' + flavours('conjunction') + '. Baked in Shimla.',
  catalog: 'Choose ' + flavours('disjunction') + ' cookies for a single or bulk order.',
  missing: 'Page not found', crumbled: ['That page', 'crumbled.'], back: 'Back to the bakery',
};

export const NAV = {
  home: 'Home', cookies: 'Our cookies', business: 'For business',
  order: 'Your order', orderShort: 'order', orderNow: 'Order now', skip: 'Skip to content',
  primary: 'Primary', menu: 'Menu', open: 'Open menu', close: 'Close menu',
};

export const FOOTER = {
  line: flavours('conjunction') + ' cookies. Baked in Shimla, delivered fresh in Chandigarh, Mohali and Panchkula.',
  rights: COMPANY,
};

export const HOME = {
  loading: 'Loading ' + SITE_NAME, story: 'Our Shimla story',
  baked: ['Baked in', 'Shimla.'], delivered: ['Delivered', 'fresh.'],
  storyCopy: 'We bake in Shimla and deliver to Chandigarh, Mohali and Panchkula. Our cookies keep for 25 days from the bake date printed on each pack.',
  choose: 'Choose your cookies →', ingredients: 'Key ingredients', pairing: 'Try it with',
  add: 'Add to order', select: 'Choose a flavour', show: 'Show flavour',
};

export const SHOP = {
  origin: 'Baked in Shimla', title: ['Our', 'cookies.'],
  single: 'Single order', bulk: 'Bulk order', quote: 'Bulk enquiry',
  cookie: 'cookie', cookies: 'cookies', increase: 'Increase', decrease: 'Decrease',
  quantity: 'quantity', remove: 'Remove', add: 'Add',
  addToCart: 'Add to cart', guide: 'Pack sizes & prices', mrp: 'MRP', countHint: 'Enter the number of individual cookies you’d like.',
  packs: [
    ['sachet', '30 g sachet', '2 cookies, one flavour', '₹20'],
    ['carton', '90 g carton', '6 cookies, one flavour', '₹99'],
    ['carton', '200 g carton', 'One flavour', '₹199'],
    ['tin', '300 g gift tin', 'All three flavours', '₹449'],
    ['bulk', '1 kg bulk pack', 'Loose, one flavour', '₹750'],
  ],
  singleHint: 'Add a flavour to your cart, then adjust the quantity.',
  bulkHint: 'Type a quantity or use +' + BULK_STEP + ' to add cookies in batches.',
};

export const ORDER = {
  type: 'Order type', home: 'For home', business: 'Business enquiry',
  businessTitle: ['Business', 'enquiries.'], title: ['Your', 'order.'],
  choose: 'Choose cookies', more: '+ Add cookies', empty: 'Choose a flavour to start your order.',
  businessHint: 'Ask about branded two-cookie sachets, assorted gift tins or 1 kg packs. Tell us how many you need and where to deliver them.',
  greeting: 'Hello ' + BRAND + ', ',
  singleIntro: "I'd like to order the following cookies.", businessIntro: 'I have a business enquiry.',
  bulkIntro: "I'd like a quote for a bulk order.", notes: 'Bulk order notes (optional)',
  placeholder: 'Pack size, quantity and delivery city', message: 'Your message',
  whatsapp: 'Continue on WhatsApp', bulkCopy: 'Copy bulk enquiry', businessCopy: 'Copy enquiry',
  singleCopy: 'Copy order', draft: 'Your draft', copied: 'Copied to clipboard. Nothing has been sent.',
  manual: 'Select and copy the draft below.', pending: 'Draft only. Online ordering is not connected yet.',
};

export const STAGES = [
  ['Mixing the dough', 'Stirring the dough', 'Folding the dough', 'Mixing it all together'],
  ['Shaping the cookies', 'Rolling little rounds', 'Filling the tray', 'One scoop at a time'],
  ['Baking until golden', 'Browning the edges', 'Into the oven', 'Turning golden'],
];
