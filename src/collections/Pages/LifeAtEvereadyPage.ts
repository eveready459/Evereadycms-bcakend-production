import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const LifeAtEvereadyPage: CollectionConfig = {
  slug: 'lifeAtEvereadyPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'lifeAtEvereadyPage' }),
    read: Readpermission({ collection: 'lifeAtEvereadyPage' }),
    update: Updatepermission({ collection: 'lifeAtEvereadyPage' }),
    delete: Deletepermission({ collection: 'lifeAtEvereadyPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'lifeAtEvereadyPage',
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
          collection: 'lifeAtEvereadyPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'lifeAtEvereadyPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'lifeAtEvereadyPage',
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
          label: 'Enter Content For H1 Heading',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'desktop',
          label: 'Desktop Banner Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'mobile',
          label: 'Mobile Banner Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'video',
          label: 'Upload Banner Video',
          // required: true,
        },
      ],
    },

    // Joy At Work Section
    {
      type: 'group',
      label: 'Joy At Work Section',
      name: 'joyAtWorkSection',
      fields: [
        {
          type: 'text',
          label: 'Section Heading ',
          name: 'heading',
          // required: true,
        },
        {
          type: 'textarea',
          label: 'Section Description',
          name: 'description',
          // required: true,
        },
        {
          type: 'array',
          name: 'images',
          label: 'Upload Images For Slider',
          fields: [
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              label: 'Upload Images For',
              name: 'sliderImages',
            },
          ],
        },
        {
          type: 'array',
          name: 'videos',
          label: 'Upload Videos For Slider',
          fields: [
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              label: 'Upload Thumbnail Images For',
              name: 'sliderImages',
            },
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              label: 'Upload Videos For',
              name: 'sliderVideos',
            },
          ],
        },
      ],
    },

    // Employment Values Section
    {
      type: 'group',
      label: 'Employment Values Section',
      name: 'employmentValuesSection',
      fields: [
        {
          type: 'text',
          label: 'Employment Values Section Heading',
          name: 'sectionHeading',
          // required: true,
        },
        {
          type: 'array',
          name: 'values',
          label: 'List Of All Employment Values.',
          // required: true,
          fields: [
            {
              type: 'text',
              label: 'Employment Values Title',
              name: 'title',
              // required: true,
            },
            {
              type: 'text',
              label: 'Employment Values Description',
              name: 'description',
              // required: true,
            },
            {
              type: 'upload',
              relationTo: 'iconMedia',
              label: 'Upload Icon Media',
              name: 'icon',
              // required: true,
            },
          ],
        },
      ],
    },

    // Diversity Inclusion
    {
      type: 'group',
      name: 'diversity',
      label: 'Enter Content For Diversity Inclusion Section',
      fields: [
        {
          type: 'text',
          name: 'heading',
          label: 'Enter Content For Diversity Inclusion Heading',
        },
        {
          type: 'text',
          name: 'subHeading',
          label: 'Enter Content For Diversity Inclusion Description',
        },
        {
          type: 'textarea',
          name: 'description',
          label: 'Enter Content For Diversity Inclusion Sub Heading',
        },
        {
          type: 'array',
          name: 'content',
          label: 'Enter Different Content For Diversity Inclusion Section',
          fields: [
            {
              type: 'upload',
              name: 'image',
              relationTo: 'bannerMedia',
              label: 'Upload Image',
            },
            {
              type: 'array',
              name: 'points',
              label: 'Enter Points',
              fields: [
                {
                  type: 'textarea',
                  name: 'item',
                  label: 'Enter Point Details',
                },
              ],
            },
          ],
        },
      ],
    },

    // Recognition Section
    {
      type: 'array',
      name: 'recognition',
      label: 'Enter Content For Recognition Section',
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
          type: 'text',
          name: 'headingThree',
          label: 'Enter Heading Three',
        },
        {
          type: 'text',
          name: 'description',
          label: 'Enter Description',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'image',
          label: 'Upload Image',
        },
      ],
    },

    // Testimonials
    {
      type: 'array',
      name: 'testimonials',
      label: 'Enter Testimonials',
      fields: [
        {
          type: 'text',
          name: 'name',
          label: 'Enter name',
        },
        {
          type: 'text',
          name: 'role',
          label: 'Enter Role',
        },
        {
          type: 'number',
          name: 'age',
          label: 'Enter Age',
        },
        {
          type: 'textarea',
          name: 'description',
          label: 'Enter Content',
        },
        {
          type: 'upload',
          relationTo: 'testimonialsMedia',
          name: 'image',
          label: 'Upload Image',
        },
      ],
    },

    // Awards Section

    {
      type: 'group',
      label: 'Enter Content For Awards Section',
      name: 'awards',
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
          type: 'text',
          name: 'headingThree',
          label: 'Enter Heading Three',
        },
        {
          type: 'textarea',
          name: 'description',
          label: 'Enter Description',
        },
        {
          type: 'array',
          name: 'awardImages',
          label: 'Upload Award Images',
          fields: [
            {
              type: 'upload',
              relationTo: 'media',
              label: 'Upload Image',
              name: 'image',
            },
            {
              type: 'text',
              name: 'name',
              label: 'Enter name',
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
      // required: true,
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
          Field: 'src/collections/Buttons/Publish/LifeAtEvereadyPagePublishButton.tsx',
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
