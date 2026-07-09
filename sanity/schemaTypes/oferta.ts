import { defineArrayMember, defineField, defineType } from "sanity"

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
      title: "Pakiety",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "package",
          title: "Pakiet",
          fields: [
            defineField({
              name: "name",
              title: "Nazwa",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "price",
              title: "Cena",
              type: "string",
            }),
            defineField({
              name: "span",
              title: "Szerokość kolumny",
              type: "number",
              initialValue: 1,
              validation: (rule) => rule.integer().min(1).max(3),
            }),
            defineField({
              name: "items",
              title: "Zawartość",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
            }),
          ],
          preview: {
            select: { title: "name", subtitle: "price" },
          },
        }),
      ],
      validation: (rule) => rule.min(1),
    }),
    defineField({
      name: "detailsSections",
      title: "Sekcje informacji",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "detailsSection",
          title: "Sekcja informacji",
          fields: [
            defineField({
              name: "title",
              title: "Tytuł",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "span",
              title: "Szerokość kolumny",
              type: "number",
              initialValue: 1,
              validation: (rule) => rule.integer().min(1).max(3),
            }),
            defineField({
              name: "items",
              title: "Punkty",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              validation: (rule) => rule.min(1),
            }),
          ],
          preview: {
            select: { title: "title" },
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
