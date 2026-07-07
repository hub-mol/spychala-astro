import { defineArrayMember, defineField, defineType } from "sanity"

/**
 * Offer subpage (/oferta/<slug>) — one document per session type. Successor
 * of src/content/oferta/*.yaml, same shape: hero copy, card image, example
 * photos, pricing packages and the shared "dla każdej sesji" block.
 */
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
      name: "cardImage",
      title: "Zdjęcie na karcie",
      type: "image",
      options: { hotspot: true, metadata: ["lqip", "palette"] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "heroImage",
      title: "Zdjęcie w hero podstrony",
      type: "image",
      options: { hotspot: true, metadata: ["lqip", "palette"] },
      validation: (rule) => rule.required(),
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
      name: "common",
      title: "Dla każdej sesji",
      type: "object",
      fields: [
        defineField({
          name: "title",
          title: "Tytuł",
          type: "string",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "items",
          title: "Punkty",
          type: "array",
          of: [defineArrayMember({ type: "string" })],
          validation: (rule) => rule.min(1),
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
    select: { title: "title", media: "cardImage" },
  },
})
