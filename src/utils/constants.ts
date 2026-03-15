export const APP_NAME = 'CommunityDay';
export const DEMO_WHITELIST_EMAIL = 'demo.whitelist@communityday.app';

export const EVENT_DAYS = [
  { label: 'Tuesday', date: '2026-03-15' },
];

export const PREDEFINED_INTERESTS = [
  'AI / Machine Learning',
  'Fiscalization',
  'E-invoicing',
  'Retail Systems',
  'Compliance Automation',
  'Product Management',
  'Cybersecurity',
  'ERP / POS Integration',
  'Data Science',
  'Cloud Platforms',
  'Software Engineering',
  'Leadership',
];

export const FOOD_PREFERENCES = [
  'No special requirements',
  'Vegetarian',
  'Vegan',
  'Halal',
  'Gluten free',
  'Lactose free',
  'Peanut allergy',
  'Seafood allergy',
];

export const COUNTRIES = [
  { code: 'RS', name: 'Serbia', flagEmoji: 'RS' },
  { code: 'DE', name: 'Germany', flagEmoji: 'DE' },
  { code: 'HR', name: 'Croatia', flagEmoji: 'HR' },
  { code: 'SI', name: 'Slovenia', flagEmoji: 'SI' },
  { code: 'BA', name: 'Bosnia and Herzegovina', flagEmoji: 'BA' },
  { code: 'MK', name: 'North Macedonia', flagEmoji: 'MK' },
  { code: 'ME', name: 'Montenegro', flagEmoji: 'ME' },
  { code: 'AT', name: 'Austria', flagEmoji: 'AT' },
  { code: 'CH', name: 'Switzerland', flagEmoji: 'CH' },
  { code: 'US', name: 'United States', flagEmoji: 'US' },
  { code: 'GB', name: 'United Kingdom', flagEmoji: 'GB' },
  { code: 'FR', name: 'France', flagEmoji: 'FR' },
  { code: 'NL', name: 'Netherlands', flagEmoji: 'NL' },
  { code: 'SE', name: 'Sweden', flagEmoji: 'SE' },
  { code: 'PL', name: 'Poland', flagEmoji: 'PL' },
  { code: 'CZ', name: 'Czech Republic', flagEmoji: 'CZ' },
  { code: 'SK', name: 'Slovakia', flagEmoji: 'SK' },
  { code: 'HU', name: 'Hungary', flagEmoji: 'HU' },
  { code: 'RO', name: 'Romania', flagEmoji: 'RO' },
  { code: 'BG', name: 'Bulgaria', flagEmoji: 'BG' },
];

export const COLLECTIONS = {
  USERS: 'users',
  WHITELIST: 'whitelist',
  LECTURES: 'lectures',
  VOTES: 'votes',
  EXPERTS: 'experts',
  CONNECTIONS: 'connections',
  NOTIFICATIONS: 'notifications',
  COUNTRIES: 'countries',
  INTERESTS: 'interests',
} as const;
