/**
 * Image pipeline (the "toys"). One source in → clean, content-aware source out
 * for Astro <Image>, plus a P3 wide-gamut AVIF, an sRGB fallback, and an LQIP
 * blur placeholder.
 *
 *   bun run img <input> [--ratio portrait] [--max 2600] [--name slug] [--out src/assets/gallery]
 *
 * --ratio  smart auto-crop to a predefined ratio (square|portrait|landscape|4-5|wide)
 *          using sharp's attention strategy (keeps the subject), capped at --max.
 *          Omit to keep the source ratio (just downscale the long side to --max).
 *
 * Outputs:
 *   <out>/<slug>.avif                  → cropped/clean source consumed by <Image>
 *   public/images/p3/<slug>.avif       → Display-P3 tagged AVIF (wide gamut)
 *   public/images/p3/<slug>-srgb.avif  → sRGB fallback
 *   src/data/lqip.json[<slug>.avif]    → base64 blur placeholder (used by <Photo>)
 */
import sharp from "sharp"
import path from "node:path"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { RATIOS, slugify, resolveInputFile, parseFlags, capDimensions } from "./pipeline-utils.mjs"

const input = resolveInputFile("bun run img <input> [--ratio portrait] [--max 2600] [--name slug] [--out dir]")
const flags = parseFlags()

const MAX = Number(flags.max ?? 2600)
const OUT_DIR = flags.out ?? "src/assets/gallery"
const P3_DIR = "public/images/p3"
const LQIP_FILE = "src/data/lqip.json"
const slug = slugify(flags.name ?? path.basename(input, path.extname(input)))

for (const dir of [OUT_DIR, P3_DIR, "src/data"]) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
}

const meta = await sharp(input).metadata()

// ── 1. Smart crop / downscale ────────────────────────────────────────────────
let base = sharp(input).rotate() // honour EXIF orientation

if (flags.ratio) {
  const r = RATIOS[flags.ratio]
  if (!r) {
    console.error(`Unknown --ratio "${flags.ratio}". Options: ${Object.keys(RATIOS).join(", ")}`)
    process.exit(1)
  }
  const { width, height } = capDimensions(r.w, r.h, MAX)
  base = base.resize(width, height, { fit: "cover", position: sharp.strategy.attention })
} else {
  base = base.resize(MAX, MAX, { fit: "inside", withoutEnlargement: true })
}

// Buffer the processed pixels once, then fan out into the variants.
const processed = await base.toBuffer()

// ── 2. Clean source for Astro <Image> (sRGB) ─────────────────────────────────
const srcOut = path.join(OUT_DIR, `${slug}.avif`)
await sharp(processed).withIccProfile("srgb").avif({ quality: 82, effort: 4 }).toFile(srcOut)

// ── 3. Display-P3 wide-gamut AVIF + sRGB fallback ────────────────────────────
const p3Out = path.join(P3_DIR, `${slug}.avif`)
const srgbOut = path.join(P3_DIR, `${slug}-srgb.avif`)
await sharp(processed).withIccProfile("p3").avif({ quality: 84, effort: 4 }).toFile(p3Out)
await sharp(processed).withIccProfile("srgb").avif({ quality: 82, effort: 4 }).toFile(srgbOut)

// ── 4. LQIP blur placeholder (base64) ────────────────────────────────────────
const lqipBuf = await sharp(processed).resize(24).blur(1.2).webp({ quality: 40 }).toBuffer()
const lqip = `data:image/webp;base64,${lqipBuf.toString("base64")}`

const map = existsSync(LQIP_FILE) ? JSON.parse(readFileSync(LQIP_FILE, "utf8")) : {}
map[`${slug}.avif`] = lqip
writeFileSync(LQIP_FILE, JSON.stringify(map, null, 2) + "\n")

const out = await sharp(srcOut).metadata()
process.stdout.write(
  JSON.stringify(
    {
      slug,
      source: { w: meta.width, h: meta.height, space: meta.space, hasProfile: !!meta.icc },
      output: { w: out.width, h: out.height, ratio: flags.ratio ?? "source" },
      files: { src: srcOut, p3: p3Out, srgb: srgbOut },
      lqip: `${(lqip.length / 1024).toFixed(1)}kb inline`,
    },
    null,
    2,
  ) + "\n",
)
