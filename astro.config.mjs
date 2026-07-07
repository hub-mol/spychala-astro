import { defineConfig } from "astro/config"
import { loadEnv } from "vite"
import sitemap from "@astrojs/sitemap"
import sanity from "@sanity/astro"
import react from "@astrojs/react"

const env = loadEnv(process.env.NODE_ENV ?? "production", process.cwd(), "")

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
  integrations: [
    // Sanity (embedded Studio at /studio) only kicks in once
    // PUBLIC_SANITY_PROJECT_ID is set — the site builds fine without it.
    ...(env.PUBLIC_SANITY_PROJECT_ID
      ? [
          sanity({
            projectId: env.PUBLIC_SANITY_PROJECT_ID,
            dataset: env.PUBLIC_SANITY_DATASET ?? "production",
            apiVersion: "2026-07-07",
            useCdn: true,
            studioBasePath: "/studio",
          }),
          react(),
        ]
      : []),
    sitemap({ filter: (page) => !page.includes("/studio") }),
  ],
})
