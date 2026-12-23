import { isChatEnabled } from './lib/petChat';

/** Central route + navigation config. */
export const ROUTES = {
  home: '/',
  match: '/match',
  personality: '/personality',
  pets: '/pets',
  pet: (id: string) => `/pets/${encodeURIComponent(id)}`,
  compare: '/compare',
  compareWith: (ids: string[]) => `/compare?pets=${ids.map(encodeURIComponent).join(',')}`,
  community: '/community',
  events: '/events',
  ask: '/ask',
  gear: '/gear',
  credits: '/credits',
  gearFor: (category: string) => `/gear?pet=${encodeURIComponent(category)}`,
} as const;

export interface NavItem {
  to: string;
  label: string;
  description?: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { to: ROUTES.home, label: 'Home' },
  { to: ROUTES.match, label: 'Find a Pet' },
  { to: ROUTES.personality, label: 'Personality Check' },
  { to: ROUTES.pets, label: 'Explore Pets' },
  { to: ROUTES.gear, label: 'Pet Gear' },
];

export const MORE_NAV: NavItem[] = [
  ...(isChatEnabled
    ? [{ to: ROUTES.ask, label: 'Ask a Question', description: 'Quick pet-care answers from our AI assistant.' }]
    : []),
  { to: ROUTES.community, label: 'Community', description: 'Walk groups, vet picks and stories from your city.' },
  { to: ROUTES.compare, label: 'Compare Pets', description: 'Costs, care and fit side by side.' },
  { to: ROUTES.events, label: 'Events', description: 'Meetups and adoption drives in your city.' },
];

export const FOOTER_NAV: Array<{ title: string; items: NavItem[] }> = [
  {
    title: 'Find your pet',
    items: [
      { to: ROUTES.match, label: 'Deserve Quiz' },
      { to: ROUTES.personality, label: 'Personality Check' },
      { to: ROUTES.compare, label: 'Compare Pets' },
    ],
  },
  {
    title: 'Explore',
    items: [
      { to: ROUTES.pets, label: 'All Pets' },
      { to: ROUTES.gear, label: 'Pet Gear' },
    ],
  },
  {
    title: 'Community',
    items: [
      { to: ROUTES.community, label: 'City Communities' },
      { to: ROUTES.events, label: 'Events' },
    ],
  },
];
