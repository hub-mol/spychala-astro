import { defineArrayMember, defineField, defineType } from "sanity"

const spanField = () =>
  defineField({
    name: "span",
    title: "Szerokość w tabeli",
    type: "number",
    initialValue: 1,
    options: {
      list: [
        { title: "1 kolumna", value: 1 },
        { title: "2 kolumny", value: 2 },
        { title: "3 kolumny", value: 3 },
      ],
      layout: "radio",
    },
    validation: (rule) => rule.required().integer().min(1).max(3),
  })

const rowsField = (title = "Wiersze tabeli") =>
  defineField({
    name: "items",
    title,
    type: "array",
    of: [
      defineArrayMember({
        type: "string",
        title: "Wiersz",
      }),
    ],
    validation: (rule) => rule.min(1),
  })

export const oferta = defineType({
  name: "oferta",
  title: "Oferta",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Tytuł",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "order",
      title: "Kolejność",
      type: "number",
      initialValue: 0,
    }),
    defineField({
      name: "subtitle",
      title: "Podtytuł",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "ctaLabel",
      title: "Tekst przycisku CTA",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "coverImage",
      title: "Zdjęcie główne",
      type: "image",
      options: { hotspot: true, metadata: ["lqip", "palette"] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "ctaImage",
      title: "Zdjęcie CTA",
      type: "image",
      options: { hotspot: true, metadata: ["lqip", "palette"] },
      description: "Opcjonalne zdjęcie do sekcji CTA dla tej oferty.",
    }),
    defineField({
      name: "examples",
      title: "Przykładowe zdjęcia",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true, metadata: ["lqip", "palette"] },
          fields: [
            defineField({
              name: "alt",
              title: "Opis (alt)",
              type: "string",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "packages",
      title: "Tabela pakietów",
      description: "Kolumny tabeli cenowej. Każdy pakiet ma nagłówek, opcjonalną cenę i listę wierszy.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "package",
          title: "Kolumna pakietu",
          fields: [
            defineField({
              name: "name",
              title: "Nagłówek kolumny",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "price",
              title: "Cena / wyróżniony wiersz",
              type: "string",
              description: "Np. „od 550zł studio lub plener”. Wyświetla się pod nagłówkiem kolumny.",
            }),
            spanField(),
            rowsField(),
          ],
          preview: {
            select: { title: "name", price: "price", items: "items", span: "span" },
            prepare({ title, price, items, span }) {
              const rows = Array.isArray(items) ? items.length : 0
              const parts = [
                price,
                `${rows} wiersz${rows === 1 ? "" : "e"}`,
                span && span > 1 ? `span ${span}` : "",
              ].filter(Boolean)

              return {
                title,
                subtitle: parts.join(" · "),
              }
            },
          },
        }),
      ],
      validation: (rule) => rule.min(1),
    }),
    defineField({
      name: "detailsSections",
      title: "Bloki pod tabelą",
      description: "Dodatkowe kolumny lub pełnoszerokie bloki, np. „dla każdej sesji”.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "detailsSection",
          title: "Blok informacji",
          fields: [
            defineField({
              name: "title",
              title: "Nagłówek",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            spanField(),
            rowsField("Punkty"),
          ],
          preview: {
            select: { title: "title", items: "items", span: "span" },
            prepare({ title, items, span }) {
              const rows = Array.isArray(items) ? items.length : 0

              return {
                title,
                subtitle: `${rows} punkt${rows === 1 ? "" : "y"}${span && span > 1 ? ` · span ${span}` : ""}`,
              }
            },
          },
        }),
      ],
    }),
  ],
  orderings: [
    {
      title: "Kolejność",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", media: "coverImage" },
  },
})
