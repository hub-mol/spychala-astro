# HANDOFF — Spychała Photography (2026-07-07)

Migracja strony fotografki Pauliny Spychały z Webflow do Astro. Właściciel: Hubert
(hubert@molenda.dev), design engineer — komunikacja po polsku, zwięźle, techniczne
terminy OK.

## Stack (stan obecny)

- **Astro 6.4, fully static** — bez SSR, bez adaptera (wcześniej był
  @astrojs/cloudflare — usunięty). `site: https://paulinaspychala.pl`, sitemap wpięty.
- Bun (package manager), Node 25 (.nvmrc), dev server na porcie 3000
  (`astro.config.mjs`), Prettier + prettier-plugin-astro.
- PostCSS: `@csstools/postcss-global-data` + `postcss-custom-media` — breakpointy
  `@custom-media --bp-tb (max-width: 991px)`, `--bp-ml (767px)`, `--bp-mp (479px)`
  zdefiniowane w `src/styles/breakpoints.css`, używane jako `@media (--bp-tb)`.
- GSAP (animacje), PhotoSwipe v5 (lightbox), posthog-js (analityka).
- Własny pipeline obrazów na sharp: `scripts/process-image.mjs`,
  `scripts/pipeline-utils.mjs`; npm skrypty `img`, `img:p3`, `img:crop`
  (uwaga: `process-p3.mjs` i `smart-crop.mjs` wołane z package.json mogą nie
  istnieć w scripts/ — zweryfikować). Powód własnego pipeline'u: Astro image
  service nie daje kontroli ICC/P3. Obrazy = AVIF z wbudowanym profilem Display P3.

## Struktura

- Strony: `src/pages/index.astro`, `portfolio.astro`, `404.astro`.
  **Brak routes `/oferta/[slug]`** — content już czeka.
- Layout: `src/layouts/Page.astro`.
- Komponenty: `Nav`, `Footer`, `Gallery`, `Photo`, `Arrow`, `OfferCards` +
  `src/components/home/`: Hero, Portfolio, Oferta, Opinie, Proces, Faq, Cta.
- Skrypty klienckie: `src/scripts/` — analytics.ts, animations.ts, faq.ts,
  lightbox.ts, nav-toggle.ts.
- Utils: `src/utils/asset-image.ts`, `gallery-image.ts` (resolve slugów obrazów
  z `src/assets/gallery`).
- Content collections (`src/content.config.ts`, glob loader, YAML):
  - `src/content/galleries/` — bagry, czaszka, wiedzmy (title, order, images[]=slugi)
  - `src/content/oferta/` — pakiet-zdjec, sesja-analogowa, sesja-portretowa,
    sesja-zwierzaka (title, subtitle, ctaLabel, cardImage, pakiety cenowe, blok common)
- Dane: `src/data/lqip.json` (blur placeholdery), `site.json`.
- `webflow-export/` — oryginalny eksport Webflow (HTML/CSS/obrazy), źródło prawdy
  dla stylów. NIE modyfikować.

## CSS — ważne zasady (twarde wymaganie usera)

Style są **1:1 portem z Webflow** (`webflow-export/css/spychala.webflow.css`):

- Nazwy klas Webflow zachowane dokładnie (`nav_component`, `section_home_header`,
  `portfolio_anchor.is-przyklad_1`…). NIE wymyślać własnych nazw — user raz
  odrzucił całą przepisaną wersję ("wygląda bardzo źle, wróć do punktu wyjścia").
- Zmienne skrócone do krótkich tokenów: `--ff-body`, `--fs-h1`, `--tc-h`, `--pad`,
  `--sec`, `--mw`… (w `src/styles/variables.css`).
- Shorthandy zamiast osobnych właściwości (`margin-inline`, `padding-block`, `gap`).
- Selektory `#w-node-*` z Webflow zastąpione semantycznymi klasami
  (`hero-img`, `hero-heading`, `hero-link-1/2/3`, `.opinie_item > .overflow-clip`).
- Fonty w osobnym `src/styles/fonts.css` (DM Sans 400/300/100, Junicode
  regular/italic); reszta w `global.css`.

## Git — UWAGA

Repo zainicjalizowane od zera 2026-06-13: **zero commitów, brak remote'a**,
wszystko untracked. Wcześniejsza historia i repo GitHub (hub-mol/spychala)
nieaktualne. Pierwszy krok: initial commit + ewentualnie nowy remote,
żeby migracja na Sanity miała punkt odniesienia.

## Decyzja: migracja na Sanity (dzisiejsza, cel edukacyjny)

User chce się **nauczyć** Astro + Sanity pod heavy-media site. Plan uzgodniony:

1. Commit obecnego stanu (punkt wyjścia).
2. Sanity Studio (osobno lub `/studio` przez `@sanity/astro`), schema:
   `photoSeries` (title, slug, order, photos[] z hotspot) + typ dla oferty.
3. GROQ z projekcją metadanych: `asset->url`, `asset->metadata.dimensions`,
   `asset->metadata.lqip`, `asset->metadata.palette`.
4. `@sanity/image-url` → srcset/sizes, `auto('format')` (AVIF/WebP z CDN Sanity).
5. Blur-up placeholder z `metadata.lqip` (zastąpi lokalny `lqip.json`).
6. Sanity zastąpi YAML collections i lokalny pipeline sharp (docelowo).

Klient Sanity: `useCdn: true`. Strona pozostaje statyczna (build-time fetch) —
SSR/cache w KV nieaktualne, bo zrezygnowano z adaptera CF.

## TODO (poza Sanity)

- [ ] Routes `/oferta/[slug]` — content YAML gotowy (po migracji: z Sanity)
- [ ] PostHog: prawdziwy klucz (w kodzie stub/`ZASTĄP_KLUCZEM`)
- [ ] Deploy produkcyjny (paulinaspychala.pl) — hosting do ustalenia
      (statyczny build, więc CF Pages / Netlify / cokolwiek)

## Środowisko

- Dev: `bun run dev` → port 3000 (config), `.claude/launch.json` ma wpis "dev"
  z portem 4322 — zaktualizować na 3000 przy pierwszym `preview_start`.
- Screenshot preview bywa czarny przy przescrollowanych sekcjach z AVIF —
  obejście: tymczasowo `position:fixed` na sekcji przez preview_eval, screenshot,
  przywrócić.
