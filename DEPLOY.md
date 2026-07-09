# Deploy na Cloudflare Workers

Ten projekt jest statyczna strona Astro. Astro buduje pliki do folderu `dist/`, a Cloudflare Workers serwuje ten folder jako static assets.

## Jak to dziala

```txt
kod Astro
  -> bun run build
  -> dist/
  -> wrangler deploy
  -> Cloudflare Workers Static Assets
```

Nie uzywamy tu Cloudflare Pages ani adaptera `@astrojs/cloudflare`.

## Lokalnie

```bash
bun install
bun run dev
```

Dev server dziala na:

```txt
http://localhost:3000
```

Sprawdzenie produkcyjnego builda:

```bash
bun run build
```

## Deploy z Cloudflare

W ustawieniach projektu Workers:

```txt
Build command:
bun run build

Deploy command:
bunx wrangler deploy

Non-production branch deploy command:

Path:
/
```

Pole `Non-production branch deploy command` zostaw puste, dopoki nie konfigurujemy osobnych preview deployow.

## Co robi wrangler.jsonc

`wrangler.jsonc` mowi Cloudflare, ze to jest Worker o nazwie `spychala-astro` i ze ma serwowac pliki z `dist/`.

Najwazniejsza czesc:

```jsonc
"assets": {
  "directory": "./dist",
  "not_found_handling": "404-page"
}
```

`not_found_handling: "404-page"` oznacza, ze brakujace adresy dostana statyczna strone 404 z Astro.

## Czego nie robic

Nie uzywac:

```bash
wrangler pages deploy dist
```

To jest komenda dla Cloudflare Pages, nie dla Workers.

Nie dodawac adaptera:

```js
import cloudflare from "@astrojs/cloudflare"
```

Adapter jest potrzebny przy SSR/edge renderingu. Tutaj strona jest w pelni statyczna.

## Gdy deploy sie wywala

1. Sprawdz lokalnie:

```bash
bun run build
```

2. Jesli w logach widac `@astrojs/cloudflare`, to Cloudflare albo Wrangler probuje auto-konfiguracji Astro. `wrangler.jsonc` powinien to zatrzymac.

3. Jesli widac blad tokena API, sprawdz czy w zmiennych srodowiskowych projektu nie ma `CLOUDFLARE_API_TOKEN`. Nie ustawiaj go, jesli nie masz celowo przygotowanego tokena do deploya Workers.

## Commit zmian

```bash
git add wrangler.jsonc DEPLOY.md
git commit -m "Add Workers deployment docs"
git push
```
