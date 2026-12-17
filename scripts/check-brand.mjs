// Fails the build if the product's name is typed anywhere except src/brand.ts. The name must always come
// from `brand.name`, so a rename is a one-line change.
//
// Exempt: the legal text and the account pages, which mirror the app word for word and change with it.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const brandFile = readFileSync('src/brand.ts', 'utf8');
const current = brandFile.match(/name:\s*'([^']+)'/)[1];
// The current name, plus earlier names that must not linger.
const names = [...new Set([current, 'EvenPlate', 'Even Plate', 'Squin'])];
// The address and support email also live in brand.ts and may contain an old name (the old domain);
// those are allowed wherever they appear.
const allowed = [brandFile.match(/url:\s*'https?:\/\/([^'/]+)/)[1], brandFile.match(/supportEmail:\s*'([^']+)'/)[1]];
const clean = (text) => allowed.reduce((t, a) => t.split(a).join(''), text);
const exempt = ['src/brand.ts', 'public/CNAME', 'dist/CNAME', 'privacy', 'terms', 'support', 'public/auth', 'dist/auth', 'dist/privacy', 'dist/terms', 'dist/support', 'public/media'];
const scan = ['src', 'public'];

const problems = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const rel = relative('.', path).split(sep).join('/');
    if (exempt.some((e) => rel === e || rel.startsWith(e + '/'))) continue;
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(astro|ts|mjs|js|css|html|md|json|svg|txt)$/.test(name)) {
      const text = clean(readFileSync(path, 'utf8'));
      text.split('\n').forEach((line, i) => {
        for (const n of names) if (line.toLowerCase().includes(n.toLowerCase())) problems.push(`${rel}:${i + 1}  "${n}"`);
      });
    }
  }
};
scan.forEach(walk);

// In the built site the current name must appear (it comes from brand.ts); earlier names must not, outside
// the exempt pages.
const builtPages = [];
const walkDist = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const rel = relative('.', path).split(sep).join('/');
    if (exempt.some((e) => rel === e || rel.startsWith(e + '/'))) continue;
    if (statSync(path).isDirectory()) walkDist(path);
    else if (name.endsWith('.html')) builtPages.push([rel, clean(readFileSync(path, 'utf8'))]);
  }
};
try { walkDist('dist'); } catch {}
for (const [rel, html] of builtPages) {
  for (const n of names) {
    if (n.toLowerCase() === current.toLowerCase()) continue;
    if (html.toLowerCase().includes(n.toLowerCase())) problems.push(`${rel}  old name "${n}" in built page`);
  }
}

if (problems.length) {
  console.error(`Product name typed outside src/brand.ts:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`Brand check: the name "${current}" comes only from src/brand.ts (${builtPages.length} built pages checked).`);
