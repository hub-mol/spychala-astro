import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url"
import { sanityClient } from "./client"
import type { SanityImage } from "./queries"

const builder = createImageUrlBuilder(sanityClient)

// auto("format") lets the Sanity CDN negotiate AVIF/WebP per Accept header.
// Passing the full image object (not just the asset) keeps hotspot/crop
// from the Studio applied to every derived size.
export const urlFor = (source: SanityImageSource) => builder.image(source).auto("format")

export const DEFAULT_WIDTHS = [480, 768, 1080, 1600, 2000]

export function srcsetFor(source: SanityImageSource, widths: number[] = DEFAULT_WIDTHS) {
  return widths.map((w) => `${urlFor(source).width(w).url()} ${w}w`).join(", ")
}

/**
 * Everything an <img> needs, in one go: src/srcset/sizes plus intrinsic
 * dimensions (layout stability) and the lqip blur-up as inline background.
 */
export function imgAttrs(
  image: SanityImage,
  { widths = DEFAULT_WIDTHS, sizes = "100vw" }: { widths?: number[]; sizes?: string } = {},
) {
  const { dimensions, lqip } = image.asset.metadata
  return {
    src: urlFor(image)
      .width(widths[widths.length - 1])
      .url(),
    srcset: srcsetFor(image, widths),
    sizes,
    width: dimensions.width,
    height: dimensions.height,
    alt: image.alt ?? "",
    style: lqip ? `background-image:url(${lqip});background-size:cover` : undefined,
  }
}
