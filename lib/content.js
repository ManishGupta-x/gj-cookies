// These notes describe the foods themselves. There is no nutrition analysis for a cookie.
// https://millets.res.in/pub/2026/GAP-English.pdf#page=18
// https://millets.res.in/pub/2019/Millets_Indian_Himalaya.pdf#page=24
// https://ods.od.nih.gov/factsheets/Calcium-Consumer/
// https://www.urmc.rochester.edu/encyclopedia/content?ContentID=12104-1&ContentTypeID=76
// https://ods.od.nih.gov/factsheets/Manganese-Consumer/
export const COOKIES = [
  {
    id: 'jowar', name: 'Jowar', bg: '#DBAE76', ink: '#2E1A0E',
    note: 'Jowar is another name for sorghum. The whole grain contains fibre, which helps keep digestion regular.',
    ingredients: ['Jowar', 'Sharbati atta', 'Oats', 'Butter', 'Jaggery'],
    pairing: 'ginger chai',
  },
  {
    id: 'ragi', name: 'Ragi', bg: '#4A2C17', ink: '#FBEFDC', dark: true,
    note: 'Ragi, or finger millet, naturally contains calcium. Your body uses it to build and maintain strong bones.',
    ingredients: ['Ragi', 'Sharbati atta', 'Oats', 'Butter', 'Jaggery'],
    pairing: 'warm cardamom milk',
  },
  {
    id: 'coconut', name: 'Coconut', bg: '#FFF3D6', ink: '#2E1A0E',
    note: 'The white flesh of a coconut contains manganese, a mineral your body uses to turn food into energy.',
    ingredients: ['Coconut', 'Atta', 'Butter', 'Sugar'],
    pairing: 'filter coffee',
  },
];

// Set the confirmed recipient in international digits only when ordering goes live.
export const WHATSAPP_NUMBER = '';
