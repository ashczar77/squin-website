/** Everything may be indexed except the account pages; the sitemap lists the rest. */
import type { APIRoute } from 'astro';
import { brand } from '../brand';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL(brand.url);
  return new Response(`User-agent: *\nDisallow: /auth/\n\nSitemap: ${new URL('/sitemap.xml', base).href}\n`, {
    headers: { 'Content-Type': 'text/plain' },
  });
};
