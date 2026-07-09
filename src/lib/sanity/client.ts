import { createClient } from "@sanity/client"

// Deliberately not the `sanity:client` virtual module — the @sanity/astro
// integration is only enabled when PUBLIC_SANITY_PROJECT_ID is set (see
// astro.config.mjs), and this client must stay importable either way.
// The site is fully static, so every query here runs at build time.
export const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID as string | undefined
export const dataset = (import.meta.env.PUBLIC_SANITY_DATASET as string | undefined) ?? "production"
export const apiVersion = (import.meta.env.PUBLIC_SANITY_API_VERSION as string | undefined) ?? "2026-07-08"

export const sanityConfigured = Boolean(projectId)

export const sanityClient = createClient({
  projectId: projectId ?? "unconfigured",
  dataset,
  apiVersion,
  useCdn: true,
})
