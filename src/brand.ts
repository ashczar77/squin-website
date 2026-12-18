/**
 * The product's identity, in one place. Every visible mention of the name on the site reads from here:
 * page copy, titles, link previews, structured data, the wordmark and the footer. To rename the product,
 * change it here and rebuild. `scripts/check-brand.mjs` fails the build if the name is typed anywhere else.
 *
 * The legal pages are the one exception: their text mirrors the in-app documents word for word, so it
 * changes when the app's own documents change (privacy/, terms/ and support/ at the project root).
 */
export const brand = {
  name: 'Squin',
  /** Where the name comes from, in one line. */
  story: 'South African slang for clean.',
  /** The promise, in a few words. */
  tagline: 'Every ingredient, made clear. Every meal, made simple.',
  /** One plain sentence: search results, link previews, the footer. */
  description: 'A nutrition app that shows you what is in your food, in plain language.',
  /** The live address. */
  url: 'https://squinapp.com',
  supportEmail: 'support@squinapp.com',
  /** The app's link scheme: the account page opens the app with it. */
  appScheme: 'squin',
  /** Store listings. While these are null the badges read "Coming soon" and are not links. */
  stores: {
    ios: null as string | null,
    android: null as string | null,
  },
  /** Who makes it. */
  company: {
    name: 'The Ermias Collective',
    url: 'https://theermiascollective.com',
  },
} as const;
