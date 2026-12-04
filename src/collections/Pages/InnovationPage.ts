import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const InnovationPage: CollectionConfig = {
  slug: 'innovationPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'innovationPage' }),
    read: Readpermission({ collection: 'innovationPage' }),
    update: Updatepermission({ collection: 'innovationPage' }),
    delete: Deletepermission({ collection: 'innovationPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'innovationPage',
          depth: 2,
          limit: 1,
          where: { published: { equals: 'published' } },
        })
        return Response.json({
          data: documents.docs[0],
        })
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ req, data, operation }) => {
        const payload = req.payload

        const allDocs = await payload.find({
          collection: 'innovationPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'innovationPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'innovationPage',
                id: doc.id,
                data: { published: 'draft' },
              })
            }
          }
        } else {
          data.published = data.published || 'draft'
        }

        return data
      },
    ],
  },
  fields: [
    // Hero Banner Section
    {
      type: 'group',
      label: 'Hero Section',
      name: 'heroBannerSection',
      fields: [
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'desktop',
          label: 'Desktop Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'mobile',
          label: 'Mobile Image',
          // required: true,
        },
      ],
    },

    // Research, Learning & Capability Building Section
    {
      type: 'group',
      label: 'Research, Learning & Capability Building Section',
      name: 'researchSection',
      fields: [
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'leftImage',
          label: 'Left Image',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'rightImage',
          label: 'Right Image',
        },
        {
          type: 'text',
          name: 'headingOne',
          label: 'Enter Content For Heading One',
        },
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Enter Content For Heading Two',
        },
        {
          type: 'array',
          name: 'descriptionPoints',
          label: 'Enter Different Description Points',
          fields: [
            {
              type: 'textarea',
              name: 'points',
              label: 'Enter Point Description',
            },
          ],
        },
      ],
    },

    // Central Testing Laboratory
    {
      type: 'group',
      name: 'laboratory',
      label: 'Enter Content For Central Testing Laboratory',
      fields: [
        {
          type: 'text',
          name: 'headingOne',
          label: 'Enter Content For Heading One.',
        },
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Enter Content For Heading Two.',
        },
        {
          type: 'textarea',
          name: 'description',
          label: 'Enter Content For Description.',
        },
        {
          type: 'array',
          name: 'points',
          label: 'Enter Different Points',
          fields: [
            {
              type: 'upload',
              name: 'image',
              label: 'Upload Image',
              relationTo: 'bannerMedia',
            },
            {
              type: 'text',
              name: 'description',
              label: 'Enter Description',
            },
          ],
        },
      ],
    },

    // Sound Trade
    {
      type: 'group',
      name: 'soundTrade',
      label: 'Enter Content For Sound Trade Section',
      fields: [
        {
          type: 'text',
          name: 'heading',
          label: 'Enter Content For Heading On Left Side',
        },
        {
          type: 'text',
          name: 'headingOne',
          label: 'Enter Content For Heading One on Right Side',
        },
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Enter Content For Heading Two on Right Side',
        },
        {
          type: 'textarea',
          name: 'paragraphOne',
          label: 'Enter Content For Paragraph One',
        },
        {
          type: 'textarea',
          name: 'paragraphTwo',
          label: 'Enter Content For Paragraph Two',
        },
        {
          type: 'text',
          name: 'play',
          label: 'Enter Text For Play Siren',
        },
        {
          type: 'text',
          name: 'stop',
          label: 'Enter Text For Stop Siren',
        },
        {
          type: 'upload',
          relationTo: 'media',
          name: 'videoGif',
          label: 'Upload Video Play Gif',
        },
        {
          type: 'upload',
          relationTo: 'media',
          name: 'videoPng',
          label: 'Upload Video Play Png',
        },
        {
          type: 'upload',
          relationTo: 'document',
          name: 'audio',
          label: 'Upload Audio',
        },
      ],
    },

    // Design & Development Section
    {
      type: 'group',
      name: 'development',
      label: 'Enter Content For Design & Development Section',
      fields: [
        {
          type: 'upload',
          name: 'bgImage',
          relationTo: 'bannerMedia',
          label: 'Background Image',
        },
        {
          type: 'text',
          name: 'headingOne',
          label: 'Enter Content For Heading One',
        },
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Enter Content For Heading Two',
        },
        {
          type: 'array',
          name: 'points',
          label: 'Enter Points',
          fields: [
            {
              type: 'text',
              name: 'name',
              label: 'Enter Product Name',
            },
            {
              type: 'textarea',
              name: 'description',
              label: 'Enter Description One',
            },
            {
              type: 'textarea',
              name: 'descriptionTwo',
              label: 'Enter Description Two',
            },
            {
              type: 'textarea',
              name: 'descriptionThree',
              label: 'Enter Description Three',
            },
            {
              type: 'array',
              name: 'functions',
              label: 'Enter Functions',
              fields: [
                {
                  type: 'text',
                  name: 'functionPoints',
                  label: 'Enter Function Points',
                },
              ],
            },
          ],
        },
      ],
    },

    // Search Keywords
    {
      type: 'textarea',
      name: 'keywords',
      label: 'Enter Keywords For Search Keywords',
    },

    // Check Publish Status
    {
      type: 'select',
      name: 'published',
      label: 'Publication Status',
      required: true,
      options: [
        {
          label: 'Draft',
          value: 'draft',
        },
        {
          label: 'Published',
          value: 'published',
        },
      ],
      defaultValue: 'draft',
      admin: {
        hidden: true,
        description: 'Only one homepage can be published at a time.',
      },
    },

    // Check Publish Status UI
    {
      type: 'ui',
      name: 'publishControl',
      label: 'Publication Control',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/Publish/InnovationPagePublishButton.tsx',
        },
      },
    },

    // Go Back Button
    {
      type: 'ui',
      name: 'back',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/Common/BackButton.tsx',
        },
      },
    },
  ],
}
