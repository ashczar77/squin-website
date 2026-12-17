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
    title: `${n} | ${brand.tagline.replace(/\.$/, '')}`,
    description: `${n} shows you what is in your food, in plain language. Snap a plate, scan a barcode or cook from your fridge. Coming soon to iPhone and Android.`,
  },
  nav: [
    { label: 'How it works', href: '/#kitchen' },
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
     * The three beats. Each is told a sentence at a time as the scroll plays it (they read as one paragraph where
     * everything is shown at once). Every part is a complete sentence; none starts with "with" or "and".
     */
    beats: [
      {
        title: 'Show it what you have.',
        lines: ['Photograph your fridge and cupboards.', 'Every ingredient is accounted for.', 'Missed something? Fine-tune the list with a tap.'],
      },
      {
        title: 'Perfect meals, no guesswork.',
        lines: ['Recipes are built from the ingredients you have on hand.', 'Each one is fitted to your goals.', "Whether you're chasing calories or craving comfort, every recipe fits your day."],
      },
      {
        title: "Cook with a chef's confidence.",
        lines: ['Restaurant-worthy meals, made at home.', 'Guided steps and built-in timers keep you on beat.', 'Each technique is explained, so you learn the craft, not just the recipe.'],
      },
    ],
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
        { name: 'Lemon chicken, tomatoes and feta on rice', category: 'High-Protein Power', time: 35, serves: 2, difficulty: 'Easy', kcal: 610, protein: 46, satiety: 86, goal: 'Close to half of today’s protein in one plate.', sketch: 'poultry' },
        { name: 'Spinach, feta and tomato omelette', category: 'Ultra-Fast', time: 15, serves: 1, difficulty: 'Easy', kcal: 390, protein: 27, satiety: 74, goal: 'Quick and light, still filling.', sketch: 'eggs_breakfast' },
        { name: 'Garlic chicken rice bowl', category: 'Comfort Classic', time: 30, serves: 2, difficulty: 'Easy', kcal: 580, protein: 44, satiety: 81, goal: 'Steady energy for the evening.', sketch: 'rice_grain_bowl' },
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
  /**
   * Chapter: This week. The planner: choose a style and the food you like, and the week is planned; the plan comes
   * with its own shopping list. Facts match the app (features/planner): Weekly Prep is Pro (Free builds a one-day
   * Starter plan); the shopping list (Grocery Gaps) lists only what the kitchen does not already have, grouped by
   * aisle; ticked items move into the kitchen with one tap. The week's dishes use what the Tonight scan found.
   */
  week: {
    title: ['Meal prep,', 'without the fuss.'],
    beats: [
      {
        lines: ['Choose your style, from quick assemblies to batch cooking.', "Choose what kind of food you'd like to eat.", 'Your week is planned in moments.'],
      },
    ],
    /** The planner's set-up sheet (planner_config_sheet.dart). */
    config: {
      title: 'Configure Meal Plan',
      subtitle: 'Tailor horizon, schedule, and recipe vibe',
      lens: 'Fit my goal',
      horizon: {
        label: '1. Planning horizon',
        options: [
          { label: '1-Day Plan', sub: 'Today / Rapid' },
          { label: 'Weekly Prep', sub: '7 Days Cohesive', pick: true },
        ],
      },
      meals: {
        label: '2. Meals per day',
        options: [
          { n: '1', sub: 'One plate' },
          { n: '2', sub: 'Two plates', on: true },
          { n: '3', sub: 'Three plates' },
          { n: '4', sub: 'With snack' },
        ],
      },
      prep: {
        label: '3. Prep style strategy',
        options: [
          { title: 'Cook Once, Eat Twice', badge: 'Batch + Remix', text: 'Cooks a double protein or grain base in Meal 1, then remixes it into a fast new dish next.', pick: true },
          { title: 'Fastest Assembly', badge: '15 Min Max', text: 'Ready in 15 minutes or less, up to 5 ingredients, and single-pan or no-cook assembly.' },
          { title: 'Clean Out The Fridge', badge: 'On-Hand Only', text: 'Builds every meal from your 10 on-hand kitchen items with zero extra grocery trips.' },
        ],
      },
      vibe: {
        label: '4. Recipe type & vibe',
        styles: ['Fit macros', 'Getting Lean', 'Build muscle', 'Balanced', 'High protein', 'Fast'],
        style: 'Fit macros',
        stylePick: 'Balanced',
        styleNote: 'Balanced, nourishing whole-food home cooking.',
        flavorLabel: 'Flavor',
        flavors: ['No preference', 'Mediterranean', 'Greek', 'Indian', 'Mexican', 'Japanese', 'Middle Eastern'],
        flavorPick: 'Mediterranean',
      },
      generate: 'Generate Plan',
      cost: 'Uses 1 AI generation.',
    },
    /** While the plan is built (the app's progress steps, in the site's words). */
    building: {
      title: 'Building your meal plan',
      steps: ['Reading your goals', 'Planning each day', 'Balancing your macros', 'Writing your shopping list'],
    },
    /** The week, Monday to Sunday: each day's dinner (the photo), with its lunch for the phone's day view. */
    days: [
      { key: 'mon', day: 'Mon', date: 14, dinner: 'Lemon chicken, tomatoes and feta on rice', kcal: 610, tag: 'Batch cook' },
      { key: 'tue', day: 'Tue', date: 15, dinner: 'Greek chicken rice bowl', kcal: 560, tag: 'Remix' },
      { key: 'wed', day: 'Wed', date: 16, dinner: 'Baked salmon, green beans and tomatoes', kcal: 540, tag: 'Fast' },
      { key: 'thu', day: 'Thu', date: 17, dinner: 'Shakshuka with feta', kcal: 480, tag: 'One pan' },
      { key: 'fri', day: 'Fri', date: 18, dinner: 'Lemon garlic prawn orzo', kcal: 590, tag: 'Fast' },
      { key: 'sat', day: 'Sat', date: 19, dinner: 'Spinach and feta frittata', kcal: 450, tag: 'Batch cook' },
      { key: 'sun', day: 'Sun', date: 20, dinner: 'Roasted chickpea and vegetable bowl', kcal: 520, tag: 'Remix' },
    ],
    /** The planner screen (planner_screen.dart), on Monday. */
    planner: {
      title: 'Meal Planner',
      week: 'This week',
      heading: 'Planned Plates',
      meals: [
        { period: 'Lunch', title: 'Spinach and feta frittata', tag: 'Fast', time: 20, satiety: 78, photo: 'sat', sketch: 'eggs_breakfast' },
        { period: 'Dinner', title: 'Lemon chicken, tomatoes and feta on rice', tag: 'Batch cook', time: 35, satiety: 86, photo: 'mon', sketch: 'poultry' },
      ],
      add: 'Add to Today',
    },
    /** The shopping list (grocery_gaps_card.dart): only what the kitchen does not already have. */
    grocery: {
      title: 'Grocery Gaps Checklist',
      copy: 'Copy List',
      hint: 'Tap items or aisles as you shop, then move stocked items to Kitchen.',
      filters: ['All', 'To Buy'],
      aisles: [
        { label: 'Proteins & Dairy', items: [{ name: 'Salmon fillets', for: 'For Baked salmon' }, { name: 'Prawns', for: 'For Prawn orzo' }] },
        { label: 'Fresh Produce', items: [{ name: 'Green beans', for: 'For Baked salmon' }, { name: 'Courgettes', for: 'For 2 meals' }, { name: 'Red peppers', for: 'For 2 meals' }] },
        { label: 'Pantry & Grains', items: [{ name: 'Orzo', for: 'For Prawn orzo' }, { name: 'Chickpeas', for: 'For Roasted chickpea bowl' }] },
      ],
      /** The button, with the number of ticked items. */
      move: ['Move 1 Stocked Item to Kitchen', 'Move {n} Stocked Items to Kitchen'],
      moved: 'Moved {n} stocked items into Kitchen inventory.',
    },
  },
  /**
   * Chapter: Every day. The free everyday tools, in one film that plays by itself while on screen: food search,
   * the barcode scanner (being built for iOS and Android; confirm both have shipped before launch), and the day
   * they add up to. Screens follow the app (plate_blueprint_screen.dart, barcode_lookup_sheet.dart, today_screen.dart).
   * Nutrition: plain 2% Greek yogurt about 73 kcal per 100 g (USDA); a typical 40 g oat and honey bar.
   */
  everyday: {
    title: ['Every day,', 'designed and', 'deliberate.'],
    beats: [
      {
        lines: ['Search any food, and its calories and macros appear as you type.', 'Scan a barcode, and its full nutrition label appears.', 'Each meal adds to one clear view of your day.'],
      },
    ],
    search: {
      title: 'Search & Build Plate',
      hint: 'Search waffles, chicken, eggs...',
      query: 'greek yog',
      searching: 'Searching verified nutrition databases...',
      tip: 'Tap a match to add with verified macros',
      results: [
        { name: 'Greek yogurt, plain 2%', meta: '170 g · 124 kcal', source: 'Verified' },
        { name: 'Greek yogurt, honey', meta: '150 g · 165 kcal', source: 'Branded' },
        { name: 'Greek yogurt, nonfat', meta: '170 g · 100 kcal', source: 'USDA' },
        { name: 'Greek yogurt, vanilla', meta: '150 g · 140 kcal', source: 'Branded' },
        { name: 'Greek yogurt, strawberry', meta: '150 g · 150 kcal', source: 'Branded' },
      ],
      /** Each match's macros, as the app lists them (same order as `results`). */
      resultMacros: [
        { p: 17, c: 7, f: 3 },
        { p: 12, c: 21, f: 4 },
        { p: 17, c: 6, f: 0 },
        { p: 12, c: 16, f: 3 },
        { p: 11, c: 20, f: 3 },
      ],
      /** Before a search: the foods logged lately (the app's Recent source), as the screen opens. */
      recentTitle: 'Recent',
      recent: [
        { name: 'Eggs, large', meta: '2 eggs · 143 kcal', p: 13, c: 1, f: 10 },
        { name: 'Rolled oats', meta: '40 g · 150 kcal', p: 5, c: 27, f: 3 },
        { name: 'Chicken breast, grilled', meta: '150 g · 248 kcal', p: 47, c: 0, f: 5 },
        { name: 'Banana', meta: '1 medium · 105 kcal', p: 1, c: 27, f: 0 },
        { name: 'Almonds', meta: '28 g · 164 kcal', p: 6, c: 6, f: 14 },
      ],
      plate: 'Plate',
      /** The yogurt as added, then scaled up to the portion eaten. */
      item: { name: 'Greek yogurt, plain 2%', from: { g: 170, kcal: 124, p: 17, c: 7, f: 3 }, to: { g: 200, kcal: 146, p: 20, c: 8, f: 4 } },
      scan: 'Scan barcode',
      save: 'Save this plate',
    },
    barcode: {
      title: 'Scan Product Barcode',
      subtitle: 'Packaged food lookup. Does not use a plate scan.',
      snap: 'Snap Package Barcode',
      hit: { name: 'Oat & honey granola bar', serving: '1 bar (40 g)', kcal: 180, p: 4, c: 27, f: 7 },
      /**
       * The bar's Nutrition Facts panel (US FDA format), for the lifted-out label. A typical 40 g oat and honey bar;
       * % Daily Value from the FDA reference amounts (fat 78 g, saturated fat 20 g, sodium 2,300 mg, carbohydrate
       * 275 g, fibre 28 g, added sugars 50 g).
       */
      facts: {
        title: 'Nutrition Facts',
        servings: '1 serving per container',
        serving: ['Serving size', '1 bar (40g)'],
        calories: 180,
        rows: [
          { label: 'Total Fat', amount: '7g', dv: '9%', bold: true },
          { label: 'Saturated Fat', amount: '1.5g', dv: '8%' },
          { label: 'Sodium', amount: '95mg', dv: '4%', bold: true },
          { label: 'Total Carbohydrate', amount: '27g', dv: '10%', bold: true },
          { label: 'Dietary Fiber', amount: '3g', dv: '11%' },
          { label: 'Total Sugars', amount: '11g', dv: '' },
          { label: 'Includes 9g Added Sugars', amount: '', dv: '18%', indent: 2 },
          { label: 'Protein', amount: '4g', dv: '', bold: true },
        ],
      },
      add: 'Add to Plate',
    },
    today: {
      title: 'Today',
      date: 'Monday, 14 December',
      nutrition: 'Daily Nutrition',
      target: 2150,
      /** The day's targets for each macro, in grams. */
      macros: [
        { key: 'p', label: 'Protein', target: 140 },
        { key: 'c', label: 'Carbs', target: 220 },
        { key: 'f', label: 'Fat', target: 70 },
      ],
      mealsTitle: "Today's Meals",
      /**
       * The day so far (breakfast and lunch, logged earlier), and the plate just saved (the yogurt and the bar), which
       * joins it as the afternoon snack: yogurt 146 kcal (P 20, C 8, F 4) + bar 180 kcal (P 4, C 27, F 7).
       */
      meals: [
        { key: 'breakfast', period: 'Breakfast', name: 'Shakshuka with feta', time: '7:40', kcal: 472, p: 26, c: 20, f: 32 },
        { key: 'lunch', period: 'Lunch', name: 'Greek chicken rice bowl', time: '12:55', kcal: 562, p: 42, c: 58, f: 18 },
        { key: 'snack', period: 'Snack', name: 'Greek yogurt and granola bar', time: '16:10', kcal: 326, p: 24, c: 35, f: 11, saved: true },
      ],
      addPlate: 'Add Plate',
    },
  },
  /**
   * Insights: the app's quieter strengths, in three tiles that play when they come into view. Facts match the app:
   * Nutrition Analytics over 7 or 30 days (calories against target, pillar consistency, 12 micronutrients against
   * a personal RDA); coach briefs through the day (coach_intelligence_engine.dart), the weekly review is Pro;
   * privacy as in the published policy (not sold, not used for ads, deleted with the account).
   */
  insights: {
    title: ['Insights,', 'you can trust.'],
    tiles: [
      {
        key: 'patterns',
        heading: 'Your month, at a glance.',
        text: 'Thirty days of calories, macros and micros, measured against your own targets.',
      },
      {
        key: 'coach',
        heading: 'Advice that fits your day.',
        text: 'Short, timely briefs built from what you ate and how you felt.',
      },
      {
        key: 'privacy',
        heading: 'Yours, and only yours.',
        text: 'Your data is never sold or used for ads. Delete your account, and your history goes with it.',
      },
    ],
    /** Nutrition Analytics, last 30 days: each day's calories as a share of the target (1 = on target). */
    patterns: {
      title: 'Nutrition Analytics',
      range: ['7 days', '30 days'],
      days: [0.92, 1.04, 0.88, 0.97, 1.12, 0.95, 0.83, 1.01, 0.94, 0.9, 1.06, 0.98, 0.86, 0.93, 1.08, 0.99, 0.91, 0.96, 1.03, 0.87, 0.95, 1.0, 0.92, 0.97, 1.1, 0.94, 0.89, 0.98, 1.02, 0.96],
      target: 'Target',
      pillars: { title: 'Pillar consistency', items: [{ key: 'p', label: 'Protein', value: 86 }, { key: 'c', label: 'Carbs', value: 74 }, { key: 'f', label: 'Fats', value: 81 }] },
    },
    coach: {
      back: { badge: 'Coach Weekly Review', headline: '19 plates analysed on Fit my goal', pro: true },
      front: {
        badge: 'Evening Coach Check',
        headline: '38g protein and 640 kcal left tonight',
        message: 'A dinner with about 38g protein fits the room left in the daily targets.',
        action: 'Best Kitchen Match',
      },
    },
    privacy: ['Never sold', 'Never used for ads', 'Deleted with your account'],
  },
  /**
   * Every feature, one card each (before Free and Pro). Facts match the app: food search and barcode lookup are
   * free and unlimited; recipes, guided cooking from them, and weekly plans are Pro; everything else is in both.
   */
  features: {
    title: [`Everything in ${n},`, 'at a high level.'],
    items: [
      { icon: 'camera', title: 'Plate scan', text: 'One photo of your plate gives its calories, macros and micros.' },
      { icon: 'fullness', title: 'Fullness forecast', text: 'See how long a meal will keep you full before you eat it.' },
      { icon: 'micros', title: 'Micronutrients', text: 'Twelve vitamins, minerals and electrolytes, measured against your own daily needs.' },
      { icon: 'search', title: 'Food search', text: 'Search verified food databases, and calories and macros appear as you type.', badge: 'Free' },
      { icon: 'barcode', title: 'Barcode scanner', text: 'Scan any package to bring up its full nutrition label.', badge: 'Free' },
      { icon: 'today', title: 'Daily log', text: 'Every meal adds to one clear view of your day.' },
      { icon: 'fridge', title: 'Kitchen scan', text: 'Photograph your fridge and cupboards, and every ingredient is listed for you.' },
      { icon: 'recipes', title: 'Recipe studio', text: 'Recipes built from what you have, fitted to your goals and favourite cuisines.', badge: 'Pro' },
      { icon: 'timer', title: 'Guided cooking', text: 'Clear steps and built-in timers, each technique explained as you go.', badge: 'Pro' },
      { icon: 'calendar', title: 'Meal planner', text: 'A whole week of meals, planned around how you like to cook.', badge: 'Pro' },
      { icon: 'basket', title: 'Shopping list', text: 'Your plan writes its own list, minus what is already in your kitchen.' },
      { icon: 'coach', title: 'Coach', text: 'Short briefs through the day, built from what you ate and how you felt.' },
      { icon: 'chart', title: 'Insights', text: 'Thirty days of patterns, measured against your own targets.' },
      { icon: 'pulse', title: 'Energy check-ins', text: 'Note how you felt after a meal, and see which plates keep you steady.' },
      { icon: 'target', title: 'Personal targets', text: 'Calories and macros set for your body, your goal and your day.' },
      { icon: 'shield', title: 'Dietary preferences', text: 'Set your diet and its boundaries once, and every suggestion respects them.' },
    ],
  },
  /**
   * Free, Pro and the one-off packs, as the app's paywall and subscription screen present them
   * (paywall_benefits_card.dart, credit_packs_section.dart, trial_terms.dart; docs/PRICING_MODEL.md).
   * Pro's price follows the Monthly / Yearly switch; the free trial comes with the yearly plan.
   */
  pricing: {
    title: ['Start free,', 'go further with Pro.'],
    lede: 'Food search stays free for good. Pro adds recipes, meal plans and more scans.',
    billing: { month: 'Monthly', year: 'Yearly', save: 'Save 50%' },
    plans: [
      {
        key: 'free',
        kicker: 'Start here',
        name: 'Free',
        price: { month: '$0', year: '$0' },
        per: { month: '', year: '' },
        tag: { month: 'No card needed', year: 'No card needed' },
        text: 'Free shows you what is on your plate and keeps a clear log of your day.',
        features: ['3 plate scans a week', '1 kitchen scan a week', 'Food search and barcode scanner, unlimited', 'Fullness forecast and micronutrients', 'Daily log and personal targets', 'Thirty days of insights', 'Energy check-ins', 'Coach briefs through the day', 'One-day starter meal plans', 'Shopping list'],
        cta: { month: 'Get the app', year: 'Get the app' },
        terms: { month: 'Free for good. No card needed.', year: 'Free for good. No card needed.' },
      },
      {
        key: 'pro',
        kicker: 'Most popular',
        name: 'Pro',
        price: { month: '$9.99', year: '$59.99' },
        per: { month: 'a month', year: 'a year' },
        tag: { month: 'Cancel any time', year: '7 days free' },
        text: 'Pro turns your kitchen into recipes and plans your whole week around your goals.',
        features: ['Everything in Free', '35 plate scans a week', '7 kitchen scans a week, up to 4 photos each', '40 AI generations a week', 'Recipe studio', 'Guided cooking', 'Meal planner for the whole week', 'Coach weekly review'],
        cta: { month: 'Get Pro', year: 'Start your free week' },
        /** {date} becomes the day the trial ends, in the visitor's own format (src/lib/pricing.ts). */
        terms: { month: 'Billed monthly from today. The free trial comes with the yearly plan.', year: 'Pay $0 today, then $59.99 a year from {date}.' },
      },
      {
        key: 'packs',
        kicker: 'Pay once',
        name: 'Packs',
        price: { month: '$1.99', year: '$1.99' },
        per: { month: 'and up', year: 'and up' },
        tag: { month: 'No subscription', year: 'No subscription' },
        text: 'A busy week? Top up your scans once, without changing your plan.',
        features: [],
        packs: [
          { name: '25 plate scans', note: 'On any plan.', price: '$1.99' },
          { name: '80 plate scans', note: 'On any plan.', price: '$5.99' },
          { name: '20 AI generations', note: 'On Pro. Yours to keep after Pro ends.', price: '$2.99' },
        ],
        cta: { month: 'Get the app', year: 'Get the app' },
        terms: { month: 'Bought in the app, on top of your plan.', year: 'Bought in the app, on top of your plan.' },
      },
    ],
    /**
     * The paywall's comparison grid, every feature from the list above in two groups. A row's Pro value may follow
     * the switch ({ month, year }).
     */
    compare: {
      title: ['Free and Pro,', 'side by side.'],
      groups: [
        {
          name: 'Every meal',
          rows: [
            { label: 'Plate scans a week', free: '3', pro: '35' },
            { label: 'Fullness forecast', free: true, pro: true },
            { label: 'Micronutrients', free: true, pro: true },
            { label: 'Food search', free: 'Unlimited', pro: 'Unlimited' },
            { label: 'Barcode scanner', free: 'Unlimited', pro: 'Unlimited' },
            { label: 'Daily log', free: true, pro: true },
            { label: 'Personal targets', free: true, pro: true },
            { label: 'Dietary preferences', free: true, pro: true },
            { label: 'Energy check-ins', free: true, pro: true },
            { label: 'Insights', free: true, pro: true },
          ],
        },
        {
          name: 'Cook, plan and coach',
          rows: [
            { label: 'Kitchen scans a week', free: '1', pro: '7' },
            { label: 'Photos per kitchen scan', free: '1', pro: 'Up to 4' },
            { label: 'AI generations a week', free: false, pro: '40' },
            { label: 'Recipe studio', free: false, pro: true },
            { label: 'Guided cooking', free: false, pro: true },
            { label: 'Meal planner', free: 'One day', pro: 'Full week' },
            { label: 'Shopping list', free: true, pro: true },
            { label: 'Coach briefs', free: true, pro: true },
            { label: 'Coach weekly review', free: false, pro: true },
            { label: 'Price', free: '$0', pro: { month: '$9.99 a month', year: '$59.99 a year' } },
          ],
        },
      ],
    },
    /** The yearly plan's free trial, day by day (trial_terms.dart: the reminder comes two days before the end). */
    trial: {
      title: ['How the yearly', 'trial works.'],
      steps: [
        { day: 'Today', text: 'Pay $0. Every Pro feature unlocks for seven days.' },
        { day: 'Day 5', text: 'A reminder arrives two days before the trial ends.' },
        { day: 'Day 7', text: 'The yearly plan begins at $59.99. Cancel a day before, and you pay nothing.' },
      ],
    },
    small: 'Prices in US dollars. Subscriptions renew until cancelled in your App Store or Google Play settings.',
  },
  /** The close: where to get it. */
  get: {
    title: [`${n} is`, 'almost here.'],
    text: 'Coming soon to iPhone and Android.',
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
