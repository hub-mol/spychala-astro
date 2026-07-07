import type { ImageMetadata } from "astro"

// Eagerly import every processed gallery asset, keyed by clean slug.
const assets = import.meta.glob<{ default: ImageMetadata }>("../assets/gallery/*.avif", { eager: true })

const bySlug = Object.fromEntries(
  Object.entries(assets).map(([path, mod]) => [
    path
      .split("/")
      .pop()!
      .replace(/\.avif$/, ""),
    mod.default,
  ]),
)

/** Resolve a gallery slug to its ImageMetadata (or null if missing). */
export function galleryImage(slug: string): ImageMetadata | null {
  return bySlug[slug] ?? null
}
