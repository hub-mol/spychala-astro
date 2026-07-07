import { defineConfig } from "astro/config"
import sitemap from "@astrojs/sitemap"

// https://astro.build/config
export default defineConfig({
  site: "https://paulinaspychala.pl",
  srcDir: "./src",
  publicDir: "./public",
  outDir: "./dist",

  // Fully static. Astro's default sharp image service runs <Image>/<Picture>
  // at build time — no adapter needed. The wide-gamut/P3, smart-crop and LQIP
  // toys live in our own scripts/ sharp pipeline (see scripts/*.mjs), because
  // Astro's image service gives no ICC/colour-management control.
  build: {
    format: "directory",
    inlineStylesheets: "never",
  },

  vite: {
    build: { cssCodeSplit: false },
  },

  server: { host: true, port: 3000 },
  trailingSlash: "never",
  integrations: [sitemap()],
})
