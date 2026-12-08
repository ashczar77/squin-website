/**
 * The site's words. The product's name always comes from `brand` (src/brand.ts), never typed here.
 */
import { brand } from './brand';

const n = brand.name;

export const content = {
  seo: {
    title: `${n} — ${brand.tagline.replace(/\.$/, '')}`,
    description: `${n} shows you what is in your food, in plain language. Snap a plate, scan a barcode or cook from your fridge. Coming soon to iPhone and Android.`,
  },
  nav: [
    { label: 'How it works', href: '/#how' },
    { label: 'Features', href: '/#features' },
    { label: 'Pricing', href: '/#pricing' },
  ],
  cta: 'Get the app',
  hero: {
    eyebrow: 'Nutrition and kitchen coach',
    /** The tagline is the headline, split into two lines at its comma. */
    title: brand.tagline.split(/,\s*/).map((part, i, all) => (i < all.length - 1 ? `${part},` : part)),
    lede: `Snap a plate and ${n} shows you exactly what is on it, explained in plain language.`,
    secondary: 'See how it works',
    tags: {
      scan: { label: 'Photo scan', text: 'One photo, full picture' },
      coach: { label: 'Coach', text: 'Advice, never guilt' },
    },
  },
  stores: {
    note: 'Coming soon',
    ios: { small: 'Download on the', big: 'App Store' },
    android: { small: 'Get it on', big: 'Google Play' },
  },
  /** The film in the hero phone: one plate, from photo to advice. */
  film: {
    scanning: 'Reading your plate',
    plate: 'Salmon rice bowl',
    foods: ['Salmon · 140 g', 'Brown rice · 1 cup', 'Broccoli', 'Avocado · ½'],
    kcal: 620,
    share: 'This plate: 29% of your day',
    macros: [
      { key: 'protein', label: 'Protein', grams: 42, fill: 0.62 },
      { key: 'carbs', label: 'Carbs', grams: 58, fill: 0.48 },
      { key: 'fat', label: 'Fat', grams: 22, fill: 0.4 },
      { key: 'produce', label: 'Fibre', grams: 9, fill: 0.34 },
    ],
    fullness: 88,
    fullnessNote: 'Keeps you full for about 4 hours',
    coach: 'Strong on protein. A handful of greens would round out the fibre.',
    save: 'Save this plate',
    saved: 'Saved',
  },
  footer: {
    links: [
      { label: 'Privacy', href: '/privacy/' },
      { label: 'Terms', href: '/terms/' },
      { label: 'Support', href: '/support/' },
    ],
    madeBy: 'Made by',
  },
};
