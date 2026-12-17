# Squin website

The public website for Squin: the home page, the privacy, terms and support pages, and the account confirmation and password recovery pages.

This repository contains only the website. The mobile app is maintained separately.

Built with Astro (`npm ci`, then `npm run build`, output in `dist/`). The GitHub Actions workflow in `.github/workflows/pages.yml` builds every push to `main` and publishes it to GitHub Pages. Custom domain: squinapp.com.

The privacy, terms and support pages at the project root (`privacy/`, `terms/`, `support/`) and the account pages in `public/auth/` are copied from the app repository, which keeps them word for word with the app. Edit them there, not here.

Run checks with `node --test auth_site_test.mjs`.

Email action tokens use URL fragments and are verified only after the user chooses to continue. Browser sessions stay in memory. The Supabase key in `public/auth/config.mjs` is the public anon key. Never add server keys or account credentials to this repository.
