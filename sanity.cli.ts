import { defineCliConfig } from "sanity/cli"

// `bunx sanity …` (dataset, cors, tokens) runs outside Astro/Vite, so pull
// the shared PUBLIC_* vars from .env ourselves (no-op if the file is absent).
try {
  process.loadEnvFile()
} catch {}

export default defineCliConfig({
  api: {
    projectId: process.env.PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.PUBLIC_SANITY_DATASET ?? "production",
  },
})
