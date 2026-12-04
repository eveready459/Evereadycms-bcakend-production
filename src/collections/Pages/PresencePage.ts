import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const PresencePage: CollectionConfig = {
  slug: 'presencePage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'presencePage' }),
    read: Readpermission({ collection: 'presencePage' }),
    update: Updatepermission({ collection: 'presencePage' }),
    delete: Deletepermission({ collection: 'presencePage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'presencePage',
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
          collection: 'presencePage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'presencePage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'presencePage',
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
    // Hero Section
    {
      type: 'group',
      label: 'Hero Section',
      name: 'heroSection',
      fields: [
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
          type: 'text',
          name: 'headingThree',
          label: 'Enter Content For Heading Three',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'backgroundImage',
          label: 'Upload Background Image',
          required: true,
        },
      ],
    },

    // About Network Section
    {
      type: 'group',
      name: 'aboutSection',
      label: 'Enter Content For About Network Section',
      fields: [
        // Upload Right Image
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'rightImage',
          label: 'Upload Right Side Image',
          required: true,
        },
        // Upload Circle Image
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'cirlceImage',
          label: 'Upload Circle Image',
          required: true,
        },
        // Heading One
        {
          type: 'text',
          name: 'headingOne',
          label: 'Enter Content For Heading One',
        },
        // Heading Two
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Enter Content For Heading Two',
        },
        // Description One
        {
          type: 'textarea',
          name: 'descriptionOne',
          label: 'Enter Content For Description One',
        },
        // Description Two
        {
          type: 'textarea',
          name: 'descriptionTwo',
          label: 'Enter Content For Description Two',
        },
      ],
    },

    // Office Locations
    {
      type: 'group',
      name: 'locations',
      label: 'Enter Different Office Locations',
      fields: [
        {
          type: 'group',
          name: 'corporateSection',
          label: 'Enter Details For Corporate Section',
          fields: [
            {
              type: 'text',
              name: 'heading',
              label: 'Enter Heading For Corporate Office Section Heading',
            },
            {
              type: 'text',
              name: 'addressLineOne',
              label: 'Enter Address Line 1',
            },
            {
              type: 'text',
              name: 'addressLineTwo',
              label: 'Enter Address Line 2',
            },
            {
              type: 'text',
              name: 'addressLineThree',
              label: 'Enter Address Line 3',
            },
            {
              type: 'email',
              name: 'email',
              label: 'Enter Email Address',
            },
            {
              type: 'text',
              name: 'contact',
              label: 'Enter Contact Number',
            },
            {
              type: 'text',
              name: 'fax',
              label: 'Enter Fax Number',
            },
            {
              type: 'text',
              name: 'url',
              label: 'Enter Map Url',
            },
          ],
        },

        {
          type: 'group',
          name: 'salesSection',
          label: 'Enter Details For Sales Section',
          fields: [
            {
              type: 'text',
              name: 'heading',
              label: 'Enter Heading For Sales Offices Section Heading',
            },
            {
              type: 'array',
              name: 'addresslist',
              label: 'Enter Different Sales Address List',
              fields: [
                {
                  type: 'text',
                  name: 'location',
                  label: 'Enter Location',
                },
                {
                  name: 'addresss',
                  type: 'richText',
                  label: 'Enter Address',
                  editor: lexicalEditor({
                    features: () => [BoldFeature(), FixedToolbarFeature()],
                  }),
                },
                {
                  type: 'textarea',
                  name: 'city',
                  label: 'Enter City',
                },
                {
                  type: 'text',
                  name: 'contact',
                  label: 'Enter Contact Numbers',
                },
                {
                  type: 'text',
                  name: 'url',
                  label: 'Enter Map Url',
                },
              ],
            },
          ],
        },

        {
          type: 'group',
          name: 'plantSection',
          label: 'Enter Details For Plant Section',
          fields: [
            {
              type: 'text',
              name: 'heading',
              label: 'Enter Heading For Plant Location Section Heading',
            },
            {
              type: 'array',
              name: 'addresslist',
              label: 'Enter Different Plant Location Address List',
              fields: [
                {
                  type: 'text',
                  name: 'location',
                  label: 'Enter Location',
                },
                {
                  type: 'textarea',
                  name: 'address',
                  label: 'Enter Address',
                },
                {
                  type: 'textarea',
                  name: 'city',
                  label: 'Enter City',
                },
                {
                  type: 'text',
                  name: 'contact',
                  label: 'Enter Contact Numbers',
                },
                {
                  type: 'text',
                  name: 'url',
                  label: 'Enter Map Url',
                },
              ],
            },
          ],
        },

        {
          type: 'group',
          name: 'rndSection',
          label: 'Enter Details For R&D Section',
          fields: [
            {
              type: 'text',
              name: 'heading',
              label: 'Enter Heading For R & D Location Section Heading',
            },
            {
              type: 'text',
              name: 'addressLineOne',
              label: 'Enter Address Line 1',
            },
            {
              type: 'text',
              name: 'addressLineTwo',
              label: 'Enter Address Line 2',
            },
            {
              type: 'text',
              name: 'addressLineThree',
              label: 'Enter Address Line 3',
            },
            {
              type: 'email',
              name: 'email',
              label: 'Enter Email Address',
            },
            {
              type: 'text',
              name: 'contact',
              label: 'Enter Contact Number',
            },
            {
              type: 'text',
              name: 'fax',
              label: 'Enter Fax Number',
            },
            {
              type: 'text',
              name: 'url',
              label: 'Enter Map Url',
            },
          ],
        },
      ],
    },

    // Distribution Network
    {
      type: 'group',
      name: 'distributionNetworkSection',
      label: 'Enter Content For Distribution Network Section',
      fields: [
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
          type: 'textarea',
          name: 'description',
          label: 'Enter Content For Description',
        },
        // Images
        {
          type: 'upload',
          relationTo: 'media',
          name: 'centerImage',
          label: 'Upload Center Image',
        },
        {
          type: 'upload',
          relationTo: 'media',
          name: 'rightSideImage',
          label: 'Upload Right Side Image',
        },
        {
          type: 'upload',
          relationTo: 'media',
          name: 'leftSideImage',
          label: 'Upload Left Side Image',
        },
        {
          type: 'array',
          name: 'points',
          label: 'Emter Points',
          fields: [
            {
              type: 'text',
              name: 'number',
              label: 'Enter Numbers',
            },
            {
              type: 'text',
              name: 'label',
              label: 'Enter Label For Points',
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
          Field: 'src/collections/Buttons/Publish/PresencePagePublishButton.tsx',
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
