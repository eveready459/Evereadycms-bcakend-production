import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const ManufacturingPage: CollectionConfig = {
  slug: 'manufacturingPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Innovation Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'manufacturingPage' }),
    read: Readpermission({ collection: 'manufacturingPage' }),
    update: Updatepermission({ collection: 'manufacturingPage' }),
    delete: Deletepermission({ collection: 'manufacturingPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'manufacturingPage',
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
          collection: 'manufacturingPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'manufacturingPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'manufacturingPage',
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
          label: 'Hero Section Heading One',
          // required: true,
        },
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Hero Section Heading Two',
        },
        {
          type: 'text',
          name: 'headingThree',
          label: 'Hero Section Heading Three',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'desktopImage',
          label: 'Desktop Background Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'mobileImage',
          label: 'Mobile Background Image',
          // required: true,
        },
      ],
    },

    // Manufacturing Plant Location
    {
      type: 'group',
      name: 'manufacturing',
      label: 'Enter Manufacturing Plants Details',
      fields: [
        {
          type: 'text',
          name: 'heading',
          label: 'Enter Manufacturing Pleant Section Heading',
        },
        // H1 Heading
        {
          type: 'text',
          name: 'HeadingH1',
          label: 'Heading For H1',
        },
        {
          type: 'text',
          name: 'details',
          label: 'Enter Manufacturing Pleant Section Details',
        },
        {
          type: 'text',
          name: 'subDescription',
          label: 'Enter Manufacturing Pleant Section Sub Description',
        },
        {
          type: 'array',
          name: 'locations',
          label: 'Enter Plant Locations',
          fields: [
            {
              type: 'text',
              name: 'name',
              label: 'Enter Plant name',
            },
            {
              type: 'textarea',
              name: 'description',
              label: 'Enter Plant Details',
            },
            {
              type: 'textarea',
              name: 'locationDetails',
              label: 'Enter Plant Location Details',
            },
            {
              type: 'textarea',
              name: 'mapLocation',
              label: 'Enter Plant Google Map Location',
            },
            {
              type: 'array',
              name: 'plantImages',
              label: 'Upload Plant Images',
              fields: [
                {
                  type: 'upload',
                  relationTo: 'bannerMedia',
                  name: 'image',
                  label: 'Upload Plant Image',
                },
              ],
            },
            {
              type: 'group',
              name: 'overview',
              label: 'Enter Plant Overview Details',
              fields: [
                {
                  type: 'text',
                  name: 'overviewHeading',
                  label: 'Enter overView Heading Details',
                },
                {
                  type: 'array',
                  name: 'overviewPoint',
                  label: 'Enter OverView Points',
                  fields: [
                    {
                      label: 'Enter Points',
                      name: 'overviewPointDetails',
                      type: 'text',
                    },
                  ],
                },
              ],
            },
            {
              type: 'array',
              name: 'points',
              label: 'Enter Plant Overviews',
              fields: [
                {
                  type: 'text',
                  name: 'pointHeading',
                  label: 'Enter Plant Overviews Heading',
                },
                {
                  type: 'array',
                  name: 'pointDetails',
                  label: 'Enter Point Details',
                  fields: [
                    {
                      type: 'text',
                      name: 'details',
                      label: 'Enter Details',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // Sustainability Section
    {
      type: 'group',
      label: 'Sustainability Section',
      name: 'sustainability',
      fields: [
        {
          type: 'text',
          name: 'heading',
          label: 'Enter Content For Sustainability Heading Section',
        },
        {
          type: 'textarea',
          name: 'description',
          label: 'Enter Content For Sustainability Section',
        },
      ],
    },

    // Sustainability Manufacturing Key Section
    {
      type: 'group',
      name: 'sustainabilityDetails',
      label: 'Enter Key Sustainability Details',
      fields: [
        {
          name: 'sustainabilityHeadingOne',
          type: 'text',
          label: 'Enter Sustainability Section Heading one ',
        },
        {
          name: 'sustainabilityHeadingTwo',
          type: 'text',
          label: 'Enter Sustainability Section Heading one ',
        },
        {
          type: 'array',
          name: 'smart',
          label: 'Enter Content For Smart Section',
          fields: [
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'image',
              label: 'Upload Background Image',
            },
            {
              type: 'text',
              name: 'heading',
              label: 'Enter Heading',
            },
            {
              type: 'array',
              name: 'points',
              label: 'Enter Different Points',
              fields: [
                {
                  type: 'text',
                  name: 'description',
                  label: 'Enter Different Points',
                },
                {
                  type: 'checkbox',
                  name: 'enableSubPoints',
                  label: 'Enable Sub Points',
                },
                {
                  type: 'array',
                  name: 'SubPoints',
                  fields: [
                    {
                      type: 'text',
                      name: 'subPoints',
                      label: 'Enter Sub Points',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // Sustainability Product Key Section
    {
      type: 'group',
      name: 'sustainabilityProductDetails',
      label: 'Enter Key Sustainability Product Details',
      fields: [
        {
          name: 'sustainabilityHeadingOne',
          type: 'text',
          label: 'Enter Sustainability Section Heading one ',
        },
        {
          name: 'sustainabilityHeadingTwo',
          type: 'text',
          label: 'Enter Sustainability Section Heading one ',
        },
        {
          type: 'array',
          name: 'smart',
          label: 'Enter Content For Smart Section',
          fields: [
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'image',
              label: 'Upload Background Image',
            },
            {
              type: 'text',
              name: 'heading',
              label: 'Enter Heading',
            },
            {
              type: 'text',
              name: 'subHeading',
              label: 'Enter Sub Heading',
            },
            {
              type: 'array',
              name: 'points',
              label: 'Enter Different Points',
              fields: [
                {
                  type: 'text',
                  name: 'description',
                  label: 'Enter Different Points',
                },
                {
                  type: 'checkbox',
                  name: 'enableSubPoints',
                  label: 'Enable Sub Points',
                },
                {
                  type: 'array',
                  name: 'SubPoints',
                  fields: [
                    {
                      type: 'text',
                      name: 'subPoints',
                      label: 'Enter Sub Points',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // Safe Section
    {
      type: 'array',
      name: 'safe',
      label: 'Enter Content For Safe Section',
      fields: [
        {
          type: 'text',
          name: 'headingOne',
          label: 'Enter Heading One',
        },
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Enter Heading Two',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Upload Background Image',
          name: 'bgImage',
        },
        {
          type: 'text',
          name: 'pointHeading',
          label: 'Enter Point Heading',
        },
        {
          type: 'array',
          name: 'points',
          label: 'Enter Points',
          fields: [
            {
              type: 'text',
              name: 'subPoints',
              label: 'Enter Sub Points',
            },
          ],
        },
      ],
    },

    // Looking Ahead Section
    {
      type: 'group',
      name: 'lookingAhead',
      label: 'Enter Content For Looking Ahead Section',
      fields: [
        {
          type: 'text',
          name: 'heading',
          label: 'Enter Heading For Looking Ahead Section',
        },
        {
          type: 'text',
          name: 'points',
          label: 'Enter Heading For Focus Areas',
        },
        {
          type: 'text',
          name: 'areasHeading',
          label: 'Enter Focus Areas Heading',
        },
        {
          type: 'array',
          name: 'focusAreas',
          label: 'Enter Different Focus Areas',
          fields: [
            {
              type: 'upload',
              name: 'icon',
              relationTo: 'iconMedia',
            },
            {
              type: 'text',
              name: 'point',
              label: 'Enter Details',
            },
          ],
        },
        {
          type: 'textarea',
          name: 'description',
          label: 'Enter Ending Description',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'desktop',
          label: 'Desktop Background Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'mobile',
          label: 'Mobile Background Image',
          // required: true,
        },
      ],
    },

    // Awards Section
    {
      type: 'group',
      name: 'awards',
      label: 'Enter Content For Awards Section',
      fields: [
        {
          type: 'text',
          name: 'headingOne',
          label: 'Enter Heading One For Awards Section',
        },
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Enter Heading Two For Awards Section',
        },
        {
          type: 'array',
          label: 'Enter Details For Different Awards Received',
          name: 'points',
          fields: [
            {
              type: 'text',
              name: 'heading',
              label: 'Enter Heading',
            },
            {
              label: 'Enter Description',
              type: 'richText',
              name: 'description',
              editor: lexicalEditor({
                features: () => [BoldFeature(), FixedToolbarFeature()],
              }),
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
          Field: 'src/collections/Buttons/Publish/Innovation/ManufacturingPagePublishButton.tsx',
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
