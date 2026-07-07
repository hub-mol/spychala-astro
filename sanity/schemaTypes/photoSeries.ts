import { defineArrayMember, defineField, defineType } from "sanity"

/**
 * A portfolio gallery — one document per session/theme (bagry, czaszka,
 * wiedźmy…). Successor of src/content/galleries/*.yaml: the `images` slug
 * list becomes an array of Sanity image assets with hotspot cropping and
 * CDN-side metadata (dimensions, lqip, palette) queried via GROQ.
 */
export const photoSeries = defineType({
  name: "photoSeries",
  title: "Seria zdjęć",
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
      name: "photos",
      title: "Zdjęcia",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          options: {
            hotspot: true,
            metadata: ["lqip", "palette"],
          },
          fields: [
            defineField({
              name: "alt",
              title: "Opis (alt)",
              type: "string",
            }),
          ],
        }),
      ],
      validation: (rule) => rule.min(1),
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
    select: { title: "title", media: "photos.0" },
  },
})
