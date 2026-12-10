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
  /** The detailed result screen the scroll story travels through (estimates for this plate). */
  result: {
    when: 'Lunch · 12:40',
    title: 'Salmon rice bowl',
    source: 'From a photo',
    kcal: 650,
    dayShare: '30% of your day',
    day: { before: 830, goal: 2150 },
    /** In the app's order: protein, fat, carbs, then calories. */
    macros: [
      { key: 'protein', label: 'Protein', value: 40, unit: 'g', note: '24% of energy', fill: 0.72 },
      { key: 'fat', label: 'Fat', value: 30, unit: 'g', note: '41% of energy', fill: 0.6 },
      { key: 'carbs', label: 'Carbs', value: 57, unit: 'g', note: '35% of energy', fill: 0.52 },
      { key: 'produce', label: 'Calories', value: 650, unit: 'kcal', note: '30% of your day', fill: 0.3 },
    ],
    foods: [
      { name: 'Grilled salmon', portion: '140 g', kcal: 290, p: 31, c: 0, f: 17, tone: 'protein' },
      { name: 'Brown rice', portion: '1 cup', kcal: 216, p: 5, c: 45, f: 2, tone: 'carbs' },
      { name: 'Avocado', portion: '½ fruit', kcal: 114, p: 1, c: 6, f: 11, tone: 'fat' },
      { name: 'Broccoli', portion: '1 cup', kcal: 31, p: 3, c: 6, f: 0, tone: 'produce' },
      { name: 'Lemon', portion: '1 wedge', kcal: 2, p: 0, c: 1, f: 0, tone: 'neutral' },
    ],
    micros: [
      { name: 'Fibre', amount: '10 g', pct: 36, from: 'Brown rice, avocado' },
      { name: 'Vitamin B12', amount: '4.3 µg', pct: 180, from: 'Salmon' },
      { name: 'Selenium', amount: '50 µg', pct: 90, from: 'Salmon' },
      { name: 'Vitamin D', amount: '14 µg', pct: 70, from: 'Salmon' },
      { name: 'Vitamin C', amount: '63 mg', pct: 70, from: 'Broccoli' },
      { name: 'Folate', amount: '170 µg', pct: 43, from: 'Broccoli, avocado' },
      { name: 'Magnesium', amount: '163 mg', pct: 39, from: 'Brown rice' },
      { name: 'Potassium', amount: '1.2 g', pct: 26, from: 'Avocado, salmon' },
      { name: 'Iron', amount: '2.5 mg', pct: 14, from: 'Brown rice' },
    ],
    omega3: 'Omega-3 · 2.5 g, well above the daily guide',
    fullness: 88,
    fullnessNote: 'Keeps you full for about 4 hours',
    fullnessWhy: 'Protein and fibre slow digestion, so energy releases gently.',
    coach: 'Strong on protein and omega-3. A handful of leafy greens tonight would round out your iron.',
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
