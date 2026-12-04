import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import { FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const PrivacyPolicyPages: CollectionConfig = {
  slug: 'privacyPolicyPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'privacyPolicyPage' }),
    read: Readpermission({ collection: 'privacyPolicyPage' }),
    update: Updatepermission({ collection: 'privacyPolicyPage' }),
    delete: Deletepermission({ collection: 'privacyPolicyPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'privacyPolicyPage',
          depth: 2,
          limit: 1,
          where: { published: { equals: 'published' } },
        })
        const heading = documents.docs[0].heading
        const content = documents.docs[0].privacyPolicyContent
          ? convertLexicalToHTML({ data: documents.docs[0].privacyPolicyContent })
          : ''
        return Response.json({
          data: { heading, content },
        })
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ req, data, operation }) => {
        const payload = req.payload

        const allDocs = await payload.find({
          collection: 'privacyPolicyPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'privacyPolicyPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'privacyPolicyPage',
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
    // Heading
    {
      type: 'group',
      name: 'heading',
      label: 'Enter Content For Heading Section',
      fields: [
        {
          type: 'text',
          name: 'headingOne',
          label: 'Enter Heading One For Heading Section',
        },
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Enter Heading Two For Heading Section',
        },
      ],
    },
    // Give Me Red Section
    {
      type: 'richText',
      label: 'Enter Content For Privacy Policy Page',
      name: 'privacyPolicyContent',
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [...defaultFeatures, FixedToolbarFeature()],
      }),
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
          Field: 'src/collections/Buttons/Publish/PrivacyPolicyPagePublishButton.tsx',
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
