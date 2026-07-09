import groq from "groq"
import { sanityClient } from "./client"

/**
 * Asset metadata is projected straight off the CDN document: dimensions for
 * aspect-ratio boxes, lqip as the blur-up placeholder (replaces the local
 * lqip.json), palette for tinted loading backgrounds.
 */
const imageProjection = groq`
  _key,
  alt,
  hotspot,
  crop,
  asset->{
    _id,
    url,
    metadata {
      dimensions { width, height, aspectRatio },
      lqip,
      palette { dominant { background, foreground } }
    }
  }
`

export const photoSeriesQuery = groq`
  *[_type == "photoSeries"] | order(order asc) {
    _id,
    title,
    "slug": slug.current,
    order,
    photos[]{ ${imageProjection} }
  }
`

export const ofertaQuery = groq`
  *[_type == "oferta"] | order(order asc) {
    _id,
    title,
    "slug": slug.current,
    order,
    subtitle,
    ctaLabel,
    coverImage { ${imageProjection} },
    ctaImage { ${imageProjection} },
    examples[]{ ${imageProjection} },
    packages[]{ _key, name, price, span, items },
    detailsSections[]{ _key, title, span, items }
  }
`

export interface SanityImage {
  _key?: string
  alt?: string
  hotspot?: { x: number; y: number; height: number; width: number }
  crop?: { top: number; bottom: number; left: number; right: number }
  asset: {
    _id: string
    url: string
    metadata: {
      dimensions: { width: number; height: number; aspectRatio: number }
      lqip?: string
      palette?: {
        dominant?: { background?: string; foreground?: string }
      }
    }
  }
}

export interface PhotoSeries {
  _id: string
  title: string
  slug: string
  order: number
  photos: SanityImage[]
}

export interface Oferta {
  _id: string
  title: string
  slug: string
  order: number
  subtitle: string
  ctaLabel: string
  coverImage: SanityImage
  ctaImage?: SanityImage
  examples: SanityImage[]
  packages: PackageColumn[]
  detailsSections: DetailsSection[]
}

export interface PackageColumn {
  _key: string
  name: string
  price?: string
  span?: number
  items: string[]
}

export interface DetailsSection {
  _key: string
  title: string
  span?: number
  items: string[]
}

export const getPhotoSeries = () => sanityClient.fetch<PhotoSeries[]>(photoSeriesQuery)

export const getOferta = () => sanityClient.fetch<Oferta[]>(ofertaQuery)
