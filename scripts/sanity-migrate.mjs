#!/usr/bin/env node
/**
 * One-shot migration of the local YAML content into Sanity:
 *   galleries/*.yaml → photoSeries documents
 *   oferta/*.yaml    → oferta documents
 *
 * Image slugs are resolved against src/assets/* (same lookup order as the
 * site) and uploaded as assets; Sanity dedupes identical files by hash, so
 * re-running is safe — documents are createOrReplace'd under stable _ids.
 *
 * Needs PUBLIC_SANITY_PROJECT_ID + SANITY_WRITE_TOKEN in .env.
 * Run: node scripts/sanity-migrate.mjs [--dry-run]
 *
 * NOTE: uploads the processed AVIF files. If the Sanity CDN ever mangles
 * them (unsupported source format / stripped P3 profile), re-run pointing
 * ASSET_DIRS at the original masters instead.
 */
import { createClient } from "@sanity/client"
import { createReadStream } from "node:fs"
import { access, readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { parse } from "yaml"

try {
  process.loadEnvFile()
} catch {}

const DRY_RUN = process.argv.includes("--dry-run")
const ROOT = new URL("..", import.meta.url).pathname
const ASSET_DIRS = ["gallery", "portfolio", "oferta", "home", "opinie"].map((d) => path.join(ROOT, "src/assets", d))

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID
const token = process.env.SANITY_WRITE_TOKEN
if (!projectId) exit("Brak PUBLIC_SANITY_PROJECT_ID w .env")
if (!token && !DRY_RUN) exit("Brak SANITY_WRITE_TOKEN w .env")

const client = createClient({
  projectId,
  dataset: process.env.PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: process.env.PUBLIC_SANITY_API_VERSION ?? "2026-07-08",
  token,
  useCdn: false,
})

function exit(msg) {
  console.error(msg)
  process.exit(1)
}

async function findAsset(slug) {
  for (const dir of ASSET_DIRS) {
    const file = path.join(dir, `${slug}.avif`)
    try {
      await access(file)
      return file
    } catch {}
  }
  return null
}

const uploaded = new Map()
async function uploadImage(slug) {
  if (uploaded.has(slug)) return uploaded.get(slug)
  const file = await findAsset(slug)
  if (!file) exit(`Nie znaleziono pliku dla sluga "${slug}" w src/assets/*`)
  if (DRY_RUN) {
    console.log(`  [dry] upload ${path.relative(ROOT, file)}`)
    uploaded.set(slug, `image-dry-${slug}`)
    return uploaded.get(slug)
  }
  const asset = await client.assets.upload("image", createReadStream(file), {
    filename: path.basename(file),
  })
  console.log(`  ↑ ${slug} → ${asset._id}`)
  uploaded.set(slug, asset._id)
  return asset._id
}

const imageRef = (assetId, slug, alt) => ({
  _type: "image",
  _key: slug,
  asset: { _type: "reference", _ref: assetId },
  ...(alt ? { alt } : {}),
})

async function readYamlDir(dir) {
  const abs = path.join(ROOT, "src/content", dir)
  const files = (await readdir(abs)).filter((f) => /\.ya?ml$/.test(f))
  return Promise.all(
    files.map(async (f) => ({
      slug: f.replace(/\.ya?ml$/, ""),
      data: parse(await readFile(path.join(abs, f), "utf8")),
    })),
  )
}

async function put(doc) {
  if (DRY_RUN) {
    console.log(`  [dry] createOrReplace ${doc._id}`)
    return
  }
  await client.createOrReplace(doc)
  console.log(`  ✓ ${doc._id}`)
}

console.log("— galleries → photoSeries —")
for (const { slug, data } of await readYamlDir("galleries")) {
  const photos = []
  for (const imgSlug of data.images) {
    photos.push(imageRef(await uploadImage(imgSlug), imgSlug))
  }
  await put({
    _id: `photoSeries.${slug}`,
    _type: "photoSeries",
    title: data.title,
    slug: { _type: "slug", current: slug },
    order: data.order ?? 0,
    photos,
  })
}

console.log("— oferta —")
for (const { slug, data } of await readYamlDir("oferta")) {
  const examples = []
  for (const imgSlug of data.examples ?? []) {
    examples.push(imageRef(await uploadImage(imgSlug), imgSlug))
  }
  await put({
    _id: `oferta.${slug}`,
    _type: "oferta",
    title: data.title,
    slug: { _type: "slug", current: slug },
    order: data.order ?? 0,
    subtitle: data.subtitle,
    ctaLabel: data.ctaLabel,
    coverImage: imageRef(await uploadImage(data.cardImage), data.cardImage),
    ...(data.heroImage ? { ctaImage: imageRef(await uploadImage(data.heroImage), data.heroImage) } : {}),
    examples,
    packages: (data.packages ?? []).map((p, i) => ({
      _type: "package",
      _key: `${slug}-${i}`,
      name: p.name,
      ...(p.price ? { price: p.price } : {}),
      ...(p.span ? { span: p.span } : {}),
      items: p.items ?? [],
    })),
    detailsSections: data.common
      ? [
          {
            _type: "detailsSection",
            _key: `${slug}-details-0`,
            title: data.common.title,
            ...(data.common.span ? { span: data.common.span } : {}),
            items: data.common.items ?? [],
          },
        ]
      : [],
  })
}

console.log(DRY_RUN ? "Dry run OK." : "Migracja zakończona.")
