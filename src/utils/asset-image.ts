import type { ImageMetadata } from "astro"

// Every processed asset across src/assets, keyed by clean slug. Used to resolve
// content-collection image references (offer cards, etc.) to ImageMetadata.
const all = import.meta.glob<{ default: ImageMetadata }>("../assets/**/*.{avif,webp,png,jpg,jpeg}", { eager: true })

const bySlug = Object.fromEntries(
  Object.entries(all).map(([path, mod]) => [
    path
      .split("/")
      .pop()!
      .replace(/\.[^.]+$/, ""),
    mod.default,
  ]),
)

export function assetImage(slug: string): ImageMetadata | null {
  return bySlug[slug] ?? null
}
