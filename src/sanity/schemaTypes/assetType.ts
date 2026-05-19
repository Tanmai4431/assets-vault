import { defineType, defineField, defineArrayMember } from 'sanity'
import { DocumentIcon, LinkIcon, ImageIcon, DocumentTextIcon } from '@sanity/icons'

export const assetType = defineType({
  name: 'asset',
  title: 'Asset',
  type: 'document',
  icon: DocumentIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: 'assetType',
      title: 'Asset Type',
      type: 'string',
      options: {
        list: [
          { title: 'URL', value: 'url' },
          { title: 'Image', value: 'image' },
          { title: 'PDF', value: 'pdf' },
          { title: 'Screenshot', value: 'screenshot' },
        ],
        layout: 'radio',
      },
      initialValue: 'url',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      validation: (rule) =>
        rule.uri({ scheme: ['http', 'https'] }).custom((value, context) => {
          const doc = context.document as { assetType?: string } | undefined
          if (doc?.assetType === 'url' && !value) {
            return 'URL is required for URL assets'
          }
          return true
        }),
      hidden: ({ document }) => document?.assetType !== 'url',
    }),
    defineField({
      name: 'file',
      title: 'PDF File',
      type: 'file',
      options: {
        accept: '.pdf',
      },
      hidden: ({ document }) => document?.assetType !== 'pdf',
    }),
    defineField({
      name: 'image',
      title: 'Image / Thumbnail',
      type: 'image',
      description: 'The main image for this asset or a custom thumbnail for a URL/PDF.',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative Text',
        }),
      ],
      hidden: ({ document }) => document?.assetType === 'pdf', // Only hide if it's explicitly a PDF without a custom thumbnail (though we can allow it for PDFs too if we want!)
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: {
        layout: 'tags',
      },
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'createdAt',
      title: 'Created At',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      readOnly: true,
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'assetType',
      media: 'thumbnail',
    },
    prepare({ title, subtitle, media }) {
      const icons: Record<string, typeof LinkIcon> = {
        url: LinkIcon,
        image: ImageIcon,
        pdf: DocumentTextIcon,
        screenshot: ImageIcon,
      }
      return {
        title,
        subtitle: subtitle?.toUpperCase(),
        media: media || icons[subtitle] || DocumentIcon,
      }
    },
  },
  orderings: [
    {
      title: 'Created (Newest)',
      name: 'createdAtDesc',
      by: [{ field: 'createdAt', direction: 'desc' }],
    },
  ],
})
