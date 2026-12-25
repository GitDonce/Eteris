import { defineConfig } from 'astro/config';
export default defineConfig({
  base: process.env.BASE ?? '/',
  build: { inlineStylesheets: 'always' },
  // Browsers in TVs are often years behind.
  vite: { build: { target: ['chrome85', 'safari14', 'firefox85'], cssTarget: ['chrome88', 'safari14'] } },
  devToolbar: { enabled: false },
});
