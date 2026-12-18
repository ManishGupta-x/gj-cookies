// These notes describe the foods themselves. There is no nutrition analysis for a cookie.
// https://millets.res.in/pub/2026/GAP-English.pdf#page=18
// https://millets.res.in/pub/2019/Millets_Indian_Himalaya.pdf#page=24
// https://ods.od.nih.gov/factsheets/Calcium-Consumer/
// https://www.urmc.rochester.edu/encyclopedia/content?ContentID=12104-1&ContentTypeID=76
// https://ods.od.nih.gov/factsheets/Manganese-Consumer/
export const COOKIES = [
  {
    id: 'jowar', name: 'Jowar', scene: 'sunset', seed: 1.3, tone: 'dough', bg: 'var(--dough)', ink: 'var(--cocoa)',
    description: 'Our everyday cookie pairs jowar with Sharbati atta. Oats give it texture, and jaggery adds a mellow sweetness.',
    note: 'Jowar is another name for sorghum. The whole grain contains fibre, which helps keep digestion regular.',
    ingredients: ['Jowar', 'Sharbati atta', 'Oats', 'Butter', 'Jaggery'],
    pairing: 'ginger chai',
  },
  {
    id: 'ragi', name: 'Ragi', scene: 'ingredients', seed: 2.6, tone: 'dark', bg: 'var(--chip)', ink: 'var(--night-ink)',
    description: 'Ragi is also known as finger millet. We mix it with Sharbati atta and oats, then sweeten the dough with jaggery.',
    note: 'Ragi, or finger millet, naturally contains calcium. Your body uses it to build and maintain strong bones.',
    ingredients: ['Ragi', 'Sharbati atta', 'Oats', 'Butter', 'Jaggery'],
    pairing: 'warm cardamom milk',
  },
  {
    id: 'coconut', name: 'Coconut', scene: 'coconut', seed: 4.1, coconutArt: true, bg: 'var(--butter)', ink: 'var(--cocoa)',
    description: 'Coconut takes centre stage in this four-ingredient treat. We use sugar here and jaggery in our two millet cookies.',
    note: 'The white flesh of a coconut contains manganese, a mineral your body uses to turn food into energy.',
    ingredients: ['Coconut', 'Atta', 'Butter', 'Sugar'],
    pairing: 'filter coffee',
  },
];

export const DEFAULT_COOKIE = COOKIES[0].id;
export const COOKIE_NAMES = COOKIES.map(c => c.name);
