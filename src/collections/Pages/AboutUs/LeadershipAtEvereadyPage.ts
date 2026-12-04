import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const LeadershipAtEvereadyPage: CollectionConfig = {
  slug: 'leadershipAtEvereadyPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'About Us Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'leadershipAtEvereadyPage' }),
    read: Readpermission({ collection: 'leadershipAtEvereadyPage' }),
    update: Updatepermission({ collection: 'leadershipAtEvereadyPage' }),
    delete: Deletepermission({ collection: 'leadershipAtEvereadyPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'leadershipAtEvereadyPage',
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
          collection: 'leadershipAtEvereadyPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'leadershipAtEvereadyPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'leadershipAtEvereadyPage',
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
    // Leadership At Eveready Banner Section
    {
      type: 'group',
      label: 'Leadership At Eveready Banner Section',
      name: 'directorBannerSection',
      fields: [
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'bannerImage',
          label: 'Banner Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'bannerImageMobile',
          label: 'Banner Image For Mobile',
          // required: true,
        },
      ],
    },
    // Leadership At Eveready Section
    {
      type: 'group',
      label: 'Leadership At Eveready Section',
      name: 'boardOfDirectorSection',
      fields: [
        {
          type: 'text',
          name: 'primaryHeading',
          label: 'Primary Heading',
          // required: true,
        },
        {
          type: 'text',
          name: 'secondaryHeading',
          label: 'Secondary Heading',
          // required: true,
        },
        {
          type: 'textarea',
          name: 'Directordescription',
          label: 'Director Description',
          // required: true,
        },
      ],
    },

    // Leadership At Eveready Lists Section
    {
      type: 'array',
      name: 'boradOfDirectorList',
      label: 'Leadership At Eveready List',
      fields: [
        {
          type: 'text',
          name: 'directorsName',
          label: 'Director Name',
        },
        {
          type: 'text',
          name: 'directorDesignation',
          label: 'Director Designation',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'directorImage',
          label: 'Director Image',
          // required: true,
        },
        {
          type: 'richText',
          name: 'directorDetails',
          label: 'Enter Director Details',
          editor: lexicalEditor({
            features: () => [BoldFeature(), FixedToolbarFeature()],
          }),
        },
        {
          type: 'array',
          name: 'otherDirectorships',
          label: 'Enter Other Directorship Details',
          fields: [
            {
              type: 'text',
              label: 'Enter Company Details',
              name: 'companyname',
            },
            {
              type: 'text',
              label: 'Enter Position in Company',
              name: 'position',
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
      //required: true,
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
          Field:
            'src/collections/Buttons/Publish/AboutUs/LeadershipAtEvereadyPagePublishButton.tsx',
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
