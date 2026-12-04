import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const BoardCommitteesPage: CollectionConfig = {
  slug: 'boardCommitteesPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Investor Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'boardCommitteesPage' }),
    read: Readpermission({ collection: 'boardCommitteesPage' }),
    update: Updatepermission({ collection: 'boardCommitteesPage' }),
    delete: Deletepermission({ collection: 'boardCommitteesPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'boardCommitteesPage',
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
          collection: 'boardCommitteesPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'boardCommitteesPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'boardCommitteesPage',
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
      name: 'heroBanner',
      label: 'Hero Banner',
      fields: [
        {
          type: 'upload',
          name: 'desktopImage',
          label: 'Desktop Banner Image',
          relationTo: 'bannerMedia',
        },
        {
          type: 'upload',
          name: 'mobileImage',
          label: 'Mobile Banner Image',
          relationTo: 'bannerMedia',
        },
      ],
    },

    // Committees Section
    {
      type: 'group',
      name: 'committeesSection',
      label: 'Our Committees',
      fields: [
        {
          type: 'text',
          name: 'primaryHeading',
          label: 'Primary Heading',
        },
        {
          type: 'text',
          name: 'secondaryHeading',
          label: 'Secondary Heading',
        },
        {
          type: 'textarea',
          name: 'description',
          label: 'Section Description',
        },
        {
          type: 'upload',
          name: 'backgroundImage',
          label: 'Background Image',
          relationTo: 'media',
        },
        {
          type: 'upload',
          name: 'dividerImage',
          label: 'Divider Image',
          relationTo: 'media',
        },
        {
          type: 'array',
          name: 'committeeList',
          label: 'Committees',
          fields: [
            {
              type: 'text',
              name: 'committeeTitle',
              label: 'Committee Title',
            },
            {
              type: 'array',
              name: 'members',
              label: 'Committee Members',
              fields: [
                {
                  type: 'text',
                  name: 'memberName',
                  label: 'Member Name',
                },
                {
                  type: 'text',
                  name: 'memberRole',
                  label: 'Member Role',
                },
              ],
            },
          ],
        },
      ],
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
          Field: 'src/collections/Buttons/Publish/BoardCommitteesPagePublishButton.tsx',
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
