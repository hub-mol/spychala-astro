import { defineCollection, z } from "astro:content"
import { glob } from "astro/loaders"

/**
 * Portfolio galleries — one YAML file per session/theme. `images` is a list of
 * slugs resolved against src/assets/gallery (see utils/gallery-image.ts).
 * Shaped so a visual CMS (Keystatic) can be layered on later without changes.
 */
const galleries = defineCollection({
  loader: glob({ base: "./src/content/galleries", pattern: "**/*.{yaml,yml}" }),
  schema: z.object({
    title: z.string(),
    order: z.number().default(0),
    images: z.array(z.string()).min(1),
  }),
})

/**
 * Offer subpages (/oferta/<slug>). Each = a session type with hero copy, a
 * gallery of example slugs, and pricing packages. `common` is the shared
 * "for every session" block shown under the packages.
 */
const oferta = defineCollection({
  loader: glob({ base: "./src/content/oferta", pattern: "**/*.{yaml,yml}" }),
  schema: z.object({
    title: z.string(),
    order: z.number().default(0),
    subtitle: z.string(),
    ctaLabel: z.string(),
    cardImage: z.string(),
    /** Faded photo behind the subpage hero heading. */
    heroImage: z.string(),
    /** Collage slugs in DOM order; positions come from the shared layout. */
    examples: z.array(z.string()).default([]),
    packages: z
      .array(
        z.object({
          name: z.string(),
          price: z.string().optional(),
          span: z.number().int().min(1).max(3).optional(),
          headingStyle: z.enum(["default", "large"]).default("default"),
          items: z.array(z.string()).default([]),
        }),
      )
      .min(1),
    common: z.object({
      title: z.string(),
      span: z.number().int().min(1).max(3).optional(),
      headingStyle: z.enum(["default", "large"]).default("default"),
      items: z.array(z.string()).min(1),
    }),
  }),
})

export const collections = { galleries, oferta }
