/**
 * The site's words. The product's name always comes from `brand` (src/brand.ts), never typed here.
 */
import { brand } from './brand';

const n = brand.name;

/** One sentence of the tagline, as two lines (broken after its comma). */
const sentence = (i: number) => (brand.tagline.split(/(?<=\.)\s+/)[i] ?? '').split(/(?<=,)\s+/);

/** One choice on the kitchen screen: selected (on), ready to make, or missing a few things. */
type KitchenChoice = { label: string; on?: boolean; ready?: boolean; missing?: string[] };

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
    /** The tagline's first sentence, broken after its comma. (The second opens the Tonight chapter.) */
    title: sentence(0),
    lede: `Snap a plate and ${n} shows you exactly what is on it, explained in plain language.`,
    secondary: 'See how it works',
    tags: {
      scan: { label: 'Photo scan', text: 'One photo, full picture' },
      coach: { label: 'Coach', text: 'Advice, never guilt' },
    },
  },
  /**
   * Chapter: Tonight. The kitchen: photos of the fridge and pantry become a list of what you have, then recipes
   * that fit your goal, then cooking step by step. Facts match the app (features/kitchen): up to 4 photos per
   * scan; recipes use only what was found plus oil, salt, pepper and water; recipes are Pro; Free includes one
   * kitchen scan a week.
   */
  tonight: {
    /** The tagline's second sentence. */
    title: sentence(1),
    /**
     * The three beats. Each is told a phrase at a time as the scroll plays it (the phrases read as one paragraph
     * where everything is shown at once).
     */
    beats: [
      {
        title: 'Show it what you have.',
        lines: ['Photograph your fridge and cupboards,', 'and every ingredient is accounted for.', 'Missed something? Fine-tune the list with a tap.'],
      },
      {
        title: 'Perfect meals, without the guesswork.',
        lines: ['Recipes built from the ingredients you have on hand', 'and fitted to your goals,', "whether you're chasing calories or craving comfort."],
      },
      {
        title: "Cook with a chef's confidence.",
        lines: ['Restaurant-worthy meals at home.', 'Guided walkthroughs with built-in timers that keep you on beat,', 'with each technique explained so you learn the craft, not just the recipe.'],
      },
    ],
    note: 'Recipes are part of Pro. Free includes one kitchen scan a week.',
    /**
     * What the scan finds, photo by photo. `at` is the centre of the item in its photo (fractions of the photo's
     * width and height), `size` its width there (a fraction of the photo's width). Facts from USDA data.
     */
    found: [
      { key: 'feta', from: 'fridge', name: 'Feta', fact: '14 g protein per 100 g', at: [0.485, 0.318], size: 0.13 },
      { key: 'eggs', from: 'fridge', name: 'Eggs', fact: '6 g protein each', at: [0.325, 0.305], size: 0.15 },
      { key: 'lemon', from: 'fridge', name: 'Lemons', fact: '53 mg vitamin C per 100 g', at: [0.75, 0.435], size: 0.11 },
      { key: 'spinach', from: 'fridge', name: 'Baby spinach', fact: 'Iron and folate', at: [0.49, 0.45], size: 0.14 },
      { key: 'chicken', from: 'fridge', name: 'Chicken thighs', fact: '20 g protein per 100 g', at: [0.34, 0.47], size: 0.18 },
      { key: 'parsley', from: 'fridge', name: 'Parsley', fact: 'Rich in vitamin K', at: [0.52, 0.6], size: 0.14 },
      { key: 'tomatoes', from: 'fridge', name: 'Cherry tomatoes', fact: 'Vitamin C and lycopene', at: [0.32, 0.635], size: 0.17 },
      { key: 'rice', from: 'pantry', name: 'Rice', fact: '80 g carbs per 100 g, dry', at: [0.293, 0.425], size: 0.11 },
      { key: 'oil', from: 'pantry', name: 'Olive oil', fact: 'Mostly healthy fats', at: [0.508, 0.42], size: 0.065 },
      { key: 'garlic', from: 'pantry', name: 'Garlic', fact: 'About 4 kcal a clove', at: [0.318, 0.79], size: 0.18 },
    ],
    /** The app's kitchen screen (features/kitchen/pantry_screen.dart). */
    kitchen: {
      title: 'Your kitchen',
      count: ['food on hand', 'foods on hand'],
      scanned: 'Scanned today',
      rescan: 'Scan again',
      add: 'Add something you have',
      hint: 'Lemon, feta, rice...',
      /** What the kitchen can make, as the app shows it after a scan (widgets/pantry_options_card.dart). */
      ready: 'You have what you need',
      needs: 'Needs',
      haveThese: 'I have these',
      options: [
        {
          title: 'Cuisine',
          rows: [
            { label: 'Any cuisine' },
            { label: 'Mediterranean', ready: true, on: true },
            { label: 'Indian', missing: ['cumin', 'ginger'] },
          ] as KitchenChoice[],
        },
        {
          title: 'Recipe style',
          rows: [
            { label: 'Fit my goal', on: true },
            { label: 'Build muscle', ready: true },
          ] as KitchenChoice[],
        },
      ],
      recipeCounts: [2, 4, 6],
      recipeCount: 4,
      generate: 'Generate recipes',
      cost: 'Uses 1 AI generation',
    },
    /** The app's recipe studio (features/kitchen/recipe_studio_screen.dart, widgets/recipe_studio_cards.dart). */
    recipes: {
      title: 'Recipe studio',
      banner: { label: 'Recipe type and vibe', value: "Optimized for fit today's macros" },
      heading: 'Chef recipes',
      showAll: 'Show all',
      filters: ['All (4)', 'High-Protein Power', 'Ultra-Fast', 'Comfort Classic'],
      pick: 'Coach pick for right now',
      rule: 'Only what you have, plus oil, salt, pepper and water.',
      list: [
        { name: 'Lemon chicken, tomatoes and feta on rice', category: 'High-Protein Power', time: 35, serves: 2, difficulty: 'Easy', kcal: 610, protein: 46, satiety: 86, goal: 'Close to half of today’s protein in one plate.', thumbs: ['chicken', 'lemon'] },
        { name: 'Spinach, feta and tomato omelette', category: 'Ultra-Fast', time: 15, serves: 1, difficulty: 'Easy', kcal: 390, protein: 27, satiety: 74, goal: 'Quick and light, still filling.', thumbs: ['eggs', 'spinach'] },
        { name: 'Garlic chicken rice bowl', category: 'Comfort Classic', time: 30, serves: 2, difficulty: 'Easy', kcal: 580, protein: 44, satiety: 81, goal: 'Steady energy for the evening.', thumbs: ['garlic', 'rice'] },
      ],
    },
    cook: {
      steps: [
        'Season the chicken with salt, pepper and lemon zest.',
        'Sear skin side down until golden, about 6 minutes.',
        'Add the garlic and tomatoes. Cook until they blister.',
        'Stir in the spinach until it just wilts.',
        'Serve on the rice with feta, parsley and lemon.',
      ],
      done: 'Plated up',
      logged: 'Added to today',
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
    /** How many the app tracks; the drop-down shows the most telling few for this plate. */
    microsTracked: 12,
    micros: [
      { name: 'Vitamin B12', amount: '4.3 µg', pct: 180, from: 'Salmon' },
      { name: 'Vitamin D', amount: '14 µg', pct: 70, from: 'Salmon' },
      { name: 'Vitamin C', amount: '63 mg', pct: 70, from: 'Broccoli' },
      { name: 'Folate', amount: '170 µg', pct: 43, from: 'Broccoli, avocado' },
      { name: 'Fibre', amount: '10 g', pct: 36, from: 'Brown rice, avocado' },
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
