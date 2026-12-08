import { defineConfig } from 'astro/config';
import { brand } from './src/brand';

export default defineConfig({
  site: brand.url,
  trailingSlash: 'ignore',
  vite: {
    // The project lives on an external volume where native file events are unreliable.
    server: { watch: { usePolling: true, interval: 300 } },
  },
});
