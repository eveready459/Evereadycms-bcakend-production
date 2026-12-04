import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const OurleadershipPages: CollectionConfig = {
  slug: 'ourleadershipPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'ourleadershipPage' }),
    read: Readpermission({ collection: 'ourleadershipPage' }),
    update: Updatepermission({ collection: 'ourleadershipPage' }),
    delete: Deletepermission({ collection: 'ourleadershipPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'ourleadershipPage',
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
          collection: 'ourleadershipPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'ourleadershipPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'ourleadershipPage',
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
    // Our Leadership Section
    {
      type: 'group',
      label: 'Our Leadership Section',
      name: 'ourLeadershipSection',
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

    // Our Leadership Lists Section
    {
      type: 'array',
      name: 'ourLeadershipList',
      label: 'Our Leadership List',
      fields: [
        {
          type: 'text',
          name: 'leaderName',
          label: 'Leader Name',
        },
        {
          type: 'text',
          name: 'leaderDesignation',
          label: 'Leader Designation',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'leaderImage',
          label: 'Leader Image',
          // required: true,
        },
      ],
    },

    // STAKEHOLDERS RELATIONSHIP Section
    {
      type: 'array',
      name: 'stakeholdersRelationshipSection',
      label: 'Stakeholders Relation Section',
      fields: [
        {
          type: 'text',
          name: 'stakholderHeading',
          label: 'Stakholder Heading',
        },
        {
          type: 'array',
          name: 'stakeholderslist',
          label: 'Stakeholders List',
          fields: [
            {
              type: 'text',
              name: 'stakholderName',
              label: 'Stakholder Name',
            },
            {
              type: 'text',
              name: 'stakholderDesignation',
              label: 'Stakholder Designation',
            },
          ],
        },
      ],
    },

    // RISK MANAGEMENT Section
    {
      type: 'group',
      name: 'riskManagementSection',
      label: 'Risk Management Section',
      fields: [
        {
          type: 'text',
          name: 'riskManagementHeading',
          label: 'Risk Management Heading',
        },
        {
          type: 'array',
          name: 'riskManagementlist',
          label: 'Risk Management List',
          fields: [
            {
              type: 'text',
              name: 'memberName',
              label: 'Member Name',
            },
            {
              type: 'text',
              name: 'memberDesignation',
              label: 'Member Designation',
            },
          ],
        },
      ],
    },

    // NOMINATION AND REMUNERATION Section
    {
      type: 'group',
      name: 'nominationSection',
      label: 'Nomination And Remuneration Section',
      fields: [
        {
          type: 'text',
          name: 'nominationHeading',
          label: 'Heading',
        },
        {
          type: 'array',
          name: 'nominationlist',
          label: 'Nomination And Remuneration List',
          fields: [
            {
              type: 'text',
              name: 'nominationName',
              label: 'Name',
            },
            {
              type: 'text',
              name: 'nominationDesignation',
              label: 'Designation',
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
          Field: 'src/collections/Buttons/Publish/HomepagePublishButton.tsx',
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
