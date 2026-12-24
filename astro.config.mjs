import { defineConfig } from 'astro/config';
export default defineConfig({
  base: process.env.BASE ?? '/',
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
