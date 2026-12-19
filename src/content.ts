/**
 * The site's words and numbers. The product's name always comes from `brand` (src/brand.ts), never typed here.
 *
 * Every figure is real: the hero plate and the kitchen are photos read by the app's own scanner (staging,
 * 17 December 2026); the week follows the plan rules (the app's docs/PLAN_SPEC.md, section 5); the allowances
 * and prices are the app's (lib/core/billing/scan_allowance.dart, docs/PRICING_MODEL.md). Change them together.
 */
import { brand } from './brand';

const n = brand.name;

/** The big-day rule (PLAN_SPEC section 5): a big day's extra is shared by the other days of the week, rounded down to 10. */
function plannedWeek(base: number, bigDay: number, extra: number) {
  const others = 6;
  const give = Math.floor(extra / others / 10) * 10;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => ({
    day,
    kcal: i === bigDay ? base + extra : base - give,
    big: i === bigDay,
  }));
  return { base, extra, give, days, total: days.reduce((sum, d) => sum + d.kcal, 0) };
}

export const content = {
  seo: {
    title: `${n} | ${brand.tagline.replace(/\.$/, '')}`,
    description: `${n} reads your plate from one photo: each food, its portion and its calories. Plan your week, cook from your fridge, and see what keeps you full. Coming soon to iPhone and Android.`,
  },
  nav: [
    { label: 'Your plan', href: '/#plan' },
    { label: 'Kitchen', href: '/#kitchen' },
    { label: 'Features', href: '/#features' },
    { label: 'Free and Pro', href: '/#pricing' },
  ],
  cta: 'Get the app',

  /** A real scan of the hero photo (src/assets/food/salmon-bowl.jpg). `at` is where the food sits, in % of the photo; `flip` opens the label to the left of its dot. */
  hero: {
    title: brand.tagline,
    lede: `Snap your plate. ${n} names each food, estimates the portion, and adds up the calories, protein, carbs and fat.`,
    alt: 'A plate of grilled salmon, brown rice, broccoli and half an avocado, with a lemon wedge',
    foods: [
      { name: 'Grilled salmon', portion: '170 g', kcal: 350, at: [33, 44] },
      { name: 'Brown rice', portion: '155 g', kcal: 216, at: [60, 36], flip: true },
      { name: 'Broccoli', portion: '90 g', kcal: 31, at: [70, 60], flip: true },
      { name: 'Avocado', portion: 'half', kcal: 120, at: [46, 70] },
    ],
    total: { label: 'This plate', kcal: 721, protein: 44, carbs: 58, fat: 35, note: 'Includes a lemon wedge, 4 kcal.' },
  },

  /** The plan (lib/features/plan). The week is worked out by the rule above, not typed. */
  plan: {
    eyebrow: 'Your plan',
    title: 'Plan a big day. The week makes room.',
    lede: `Tell ${n} your goal, your body and your usual day. It sets your daily targets with published formulas, then keeps the whole week on plan, birthday dinner included.`,
    choices: [
      { label: 'Goal', options: ['Lose', 'Maintain', 'Gain', 'Perform', 'My own numbers'], on: 'Lose' },
      { label: 'Style', options: ['Balanced', 'High protein', 'Fullness-first', 'Mediterranean', 'Keto', '+5 more'], on: 'Mediterranean' },
      { label: 'Eating window', options: ['None', '16:8', '18:6', 'One meal a day', '5:2'], on: '16:8' },
    ],
    week: plannedWeek(2350, 5, 1200),
    bigDay: 'Saturday: birthday dinner',
    usualNote: 'on a usual',
    weekLabel: 'This week',
    onPlan: 'On plan',
    sources: 'Targets from Mifflin-St Jeor or Katch-McArdle, and the FAO/WHO activity levels.',
  },

  /** A real kitchen scan of src/assets/tonight/fridge.jpg, then real recipes from what it found (both Pro features). */
  kitchen: {
    eyebrow: 'Your kitchen',
    title: 'Show it your fridge. Dinner follows.',
    lede: `Photograph your fridge and cupboards. ${n} lists what it finds, then writes recipes from only what you have, fitted to your plan.`,
    alt: 'An open fridge with eggs, feta, chicken, spinach, tomatoes, a red pepper, cucumber, parsley, lemons, yogurt and milk',
    found: [
      { name: 'Eggs', at: [32, 29] },
      { name: 'Feta', at: [52, 31] },
      { name: 'Chicken thighs', at: [30, 49] },
      { name: 'Spinach', at: [52, 41], flip: true },
      { name: 'Lemons', at: [74, 43] },
      { name: 'Cherry tomatoes', at: [28, 67] },
      { name: 'Parsley', at: [55, 58], flip: true },
      { name: 'Milk', at: [76, 62] },
    ],
    foundCount: 11,
    foundNote: 'ingredients found in one photo',
    recipesLabel: 'Recipes from this fridge',
    recipes: [
      { title: 'Mediterranean lemon chicken skillet', minutes: 30, kcal: 380, protein: 42, serves: 2 },
      { title: 'Greek spinach and feta scramble', minutes: 10, kcal: 310, protein: 23, serves: 1 },
      { title: 'Cucumber tomato tzatziki bowl', minutes: 10, kcal: 230, protein: 15, serves: 1 },
      { title: 'Crustless chicken frittata', minutes: 40, kcal: 240, protein: 22, serves: 4 },
    ],
    perServing: 'per serving',
    scans: 'Kitchen scans: 1 a week on Free, 7 on Pro with up to 4 photos each. Recipes are Pro.',
  },

  /**
   * Every feature, one tile each. Facts match the app: food search and barcode lookup are free and unlimited;
   * recipes, guided cooking, meal plans and the Coach weekly review are Pro; the rest, macros included, is in both.
   */
  features: {
    title: [`Everything in ${n},`, 'at a glance.'],
    items: [
      { icon: 'camera', title: 'Plate scan', text: 'One photo names each food, its portion and its calories. Add or change anything, and the plate updates.', wide: true },
      { icon: 'target', title: 'Your plan', text: 'Daily targets from your goal, your body and your day, kept on plan across the week.' },
      { icon: 'fullness', title: 'Fullness', text: 'How filling a plate is likely to be, and the reasons why.' },
      { icon: 'micros', title: 'Macros and micronutrients', text: 'What each macro is made of, and eleven vitamins and minerals, against your own daily needs.' },
      { icon: 'search', title: 'Food search', text: 'Verified food databases; calories appear as you type.', badge: 'Free' },
      { icon: 'barcode', title: 'Barcode scanner', text: 'Scan a package to bring up its nutrition label.', badge: 'Free' },
      { icon: 'today', title: 'Daily log', text: 'Every meal adds to one clear view of your day.' },
      { icon: 'fridge', title: 'Kitchen scan', text: 'Photograph your fridge and cupboards; every ingredient is listed.' },
      { icon: 'recipes', title: 'Recipe studio', text: 'Recipes from what you have, fitted to your goals and cuisines.', badge: 'Pro' },
      { icon: 'timer', title: 'Guided cooking', text: 'Clear steps with built-in timers.', badge: 'Pro' },
      { icon: 'calendar', title: 'Meal plans', text: 'A day or a whole week of meals, with a shopping list.', badge: 'Pro' },
      { icon: 'pulse', title: 'Check-ins', text: 'Say how long a meal kept you full, and see which plates last.' },
      { icon: 'chart', title: 'Insights', text: 'Your day, week, month or year, measured against your own targets.' },
      { icon: 'coach', title: 'Coach', text: 'Short notes through the day, from what you ate and how it went.' },
      { icon: 'shield', title: 'Food rules', text: 'Diet, allergies and eating window, set once and respected everywhere.' },
    ],
  },

  /** Free and Pro as a nutrition label. Rows: [label, note, free, pro]. */
  pricing: {
    eyebrow: 'Free and Pro',
    title: "What's in it, per week.",
    lede: `${n} is free to use, with food search and barcodes unlimited, and every macro, vitamin and mineral free forever. Pro adds more scans, recipes from your kitchen, plans for your week and the Coach weekly review.`,
    label: `${n} Facts`,
    serving: 'one week',
    servingNote: 'refills every week',
    head: ['Amount per week', 'Free', 'Pro'],
    rows: [
      ['Plate scans', '', '3', '35'],
      ['Kitchen scans', 'up to 4 photos each on Pro', '1', '7'],
      ['AI generations', 'recipes, meal plans, plate re-checks', '0', '40'],
      ['Food search and barcodes', '', 'Unlimited', 'Unlimited'],
      ['Calories, macros and fullness', 'every plate and day', 'Yes', 'Yes'],
      ['Vitamins and minerals', 'every plate and day', 'Yes', 'Yes'],
      ['Coach weekly review', '', 'No', 'Yes'],
    ],
    price: { label: 'Price', free: '$0', pro: '$9.99', proNote: 'a month, or $59.99 a year' },
    packs: 'Need more? 25 plate scans for $1.99, 80 for $5.99, and 20 AI generations for Pro members for $2.99. Packs never expire.',
    ingredients: 'USDA FoodData Central, Open Food Facts, Google Gemini, your own check-ins.',
    free: 'Start free',
    trial: 'Try Pro free for 7 days',
    trialNote: 'The free trial comes with the yearly plan. Cancel in your store settings at least a day before it ends.',
  },

  get: {
    title: [`${n} is`, 'almost here.'],
    text: 'Coming soon to iPhone and Android.',
  },
  stores: {
    note: 'Coming soon',
    ios: { small: 'Download on the', big: 'App Store' },
    android: { small: 'Get it on', big: 'Google Play' },
  },
  footer: {
    links: [
      { label: 'Privacy', href: '/privacy/' },
      { label: 'Terms', href: '/terms/' },
      { label: 'Support', href: '/support/' },
    ],
    madeBy: 'Made by',
    quiet: 'This site has no trackers and sets no cookies.',
  },
};
