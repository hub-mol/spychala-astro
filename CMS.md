# Sanity CMS

Sanity jest przygotowane jako CMS, ale strona nadal czyta dane z lokalnych YAML-i. To pozwala spokojnie poklikac Studio bez ryzyka, ze zmienisz produkcyjny frontend przez przypadek.

## Jak odpalic Studio

W `.env` ustaw:

```bash
PUBLIC_SANITY_PROJECT_ID=twoj_project_id
PUBLIC_SANITY_DATASET=production
```

Potem:

```bash
bun run sanity:dev
```

Studio odpali sie lokalnie. Front Astro nadal dziala osobno:

```bash
bun run dev
```

## Modele danych

### Portfolio: `photoSeries`

Jedna seria zdjec, np. Bagry albo Wiedźmy.

Pola:

- `title` - tytul serii
- `slug` - adresowy slug
- `order` - kolejnosc
- `photos` - zdjecia z opcjonalnym alt

### Oferta: `oferta`

Jedna podstrona oferty.

Pola:

- `title`
- `slug`
- `order`
- `subtitle`
- `ctaLabel`
- `coverImage` - glowne zdjecie dla oferty
- `ctaImage` - opcjonalne zdjecie do CTA
- `examples` - przykladowe zdjecia
- `packages` - pakiety cenowe
- `detailsSections` - dodatkowe sekcje informacji, np. "Dla kazdej sesji"

## Hotspot i crop

`hotspot` zapisuje najwazniejszy punkt zdjecia. Przy responsywnych kadrach Sanity CDN wie, czego nie uciac.

`crop` zapisuje reczne przyciecie zrobione w Studio.

Dzieki temu jedno zdjecie moze dzialac jako pionowy cover, poziomy kadr i miniatura bez trzymania osobnych plikow.

## Import obecnych danych

Migrator jest przygotowany, ale nie trzeba go teraz uruchamiac.

Test bez zapisu:

```bash
bun run sanity:migrate -- --dry-run
```

Prawdziwy import wymaga tokena:

```bash
SANITY_WRITE_TOKEN=...
bun run sanity:migrate
```

Mapowanie importu:

- `galleries/*.yaml` -> `photoSeries`
- `oferta.cardImage` -> `oferta.coverImage`
- `oferta.heroImage` -> `oferta.ctaImage`
- `oferta.common` -> `oferta.detailsSections`

## Status

Na teraz CMS jest przygotowany do klikania i importu. Front nie pobiera jeszcze danych z Sanity.
