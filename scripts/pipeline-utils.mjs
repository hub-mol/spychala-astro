import { existsSync } from "node:fs"

/** Predefined aspect ratios the smart-crop can target. */
export const RATIOS = {
  square: { w: 1, h: 1 },
  portrait: { w: 2, h: 3 },
  landscape: { w: 3, h: 2 },
  "4-5": { w: 4, h: 5 },
  wide: { w: 16, h: 9 },
}

/**
 * Slugify a filename base (no extension): transliterate Polish characters,
 * lowercase, collapse non-alphanumerics to single hyphens.
 */
export function slugify(name) {
  const map = {
    ą: "a",
    ć: "c",
    ę: "e",
    ł: "l",
    ń: "n",
    ó: "o",
    ś: "s",
    ź: "z",
    ż: "z",
    Ą: "a",
    Ć: "c",
    Ę: "e",
    Ł: "l",
    Ń: "n",
    Ó: "o",
    Ś: "s",
    Ź: "z",
    Ż: "z",
  }
  return name
    .replace(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, (c) => map[c] ?? c)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/** Resolve a CLI input file path or exit with a usage message. */
export function resolveInputFile(usage) {
  const file = process.argv[2]
  if (!file) {
    console.error(`Usage: ${usage}`)
    process.exit(1)
  }
  if (!existsSync(file)) {
    console.error(`File not found: ${file}`)
    process.exit(1)
  }
  return file
}

/** Tiny `--flag value` / `--flag` parser over process.argv. */
export function parseFlags(argv = process.argv.slice(3)) {
  const flags = {}
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]
    if (!token.startsWith("--")) continue
    const key = token.slice(2)
    const next = argv[i + 1]
    if (next && !next.startsWith("--")) {
      flags[key] = next
      i++
    } else {
      flags[key] = true
    }
  }
  return flags
}

/**
 * Resize-cap box for a given target ratio so the longer side never exceeds
 * `max`. Returns { width, height } to feed sharp.resize() after the crop.
 */
export function capDimensions(ratioW, ratioH, max) {
  if (ratioW >= ratioH) return { width: max, height: Math.round((max * ratioH) / ratioW) }
  return { width: Math.round((max * ratioW) / ratioH), height: max }
}
