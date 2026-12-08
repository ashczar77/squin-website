// After the build: writes a Content-Security-Policy into dist/_headers (used once the site is served by
// Cloudflare). Only the site's own scripts may run: its script files, plus each inline script by its
// exact fingerprint (a SHA-256 hash, taken fresh from the built pages on every build).
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const DIST = 'dist';
// The account pages (/auth/) talk to the sign-in service.
const SUPABASE = 'https://dioynjwmaehzpsctlioj.supabase.co';

const pages = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (name.endsWith('.html')) pages.push(path);
  }
};
walk(DIST);

const hashes = new Set();
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  for (const [, attrs, body] of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    if (attrs && /\ssrc=/.test(attrs)) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
}

const policy = [
  "default-src 'self'",
  // 'wasm-unsafe-eval': the 3D models' geometry decoder (WebAssembly).
  `script-src 'self' 'wasm-unsafe-eval' https://static.cloudflareinsights.com ${[...hashes].join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob:",
  `connect-src 'self' https://cloudflareinsights.com ${SUPABASE}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const file = join(DIST, '_headers');
const headers = readFileSync(file, 'utf8');
const marker = '/*\n';
if (!headers.includes(marker)) throw new Error('_headers has no /* block');
writeFileSync(file, headers.replace(marker, `${marker}  Content-Security-Policy: ${policy}\n`));
console.log(`CSP: ${hashes.size} inline scripts across ${pages.length} pages`);
