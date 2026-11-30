import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.thomaszchin.com',
  integrations: [sitemap()],
  // Astro 7 defaults to 'jsx', which drops spaces between inline elements.
  compressHTML: true,
  devToolbar: { enabled: false },
  // The CSS is small; inlining it removes a render-blocking request.
  build: { inlineStylesheets: 'always' },
});
