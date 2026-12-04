import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const PoweringProcessPage: CollectionConfig = {
  slug: 'poweringProcessPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'About Us Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'poweringProcessPage' }),
    read: Readpermission({ collection: 'poweringProcessPage' }),
    update: Updatepermission({ collection: 'poweringProcessPage' }),
    delete: Deletepermission({ collection: 'poweringProcessPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'poweringProcessPage',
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
          collection: 'poweringProcessPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'poweringProcessPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'poweringProcessPage',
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
      name: 'hero',
      label: 'Enter Content For Powering Process Section Section',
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
          name: 'headingDescription',
          label: 'Enter Content For Heading Description',
        },
        {
          type: 'upload',
          name: 'desktopImage',
          label: 'Enter Descktop Size Image For Hero Section',
          relationTo: 'bannerMedia',
          filterOptions: {
            mimeType: { contains: 'image' },
          },
        },
        {
          type: 'upload',
          name: 'mobileImage',
          label: 'Enter Mobile Size Image For Hero Section',
          relationTo: 'bannerMedia',
          filterOptions: {
            mimeType: { contains: 'image' },
          },
        },
      ],
    },

    // Key Features :-
    {
      type: 'group',
      name: 'features',
      label: 'Enter Content For Features Sections',
      fields: [
        {
          type: 'text',
          label: 'Enter Heading For Features Section',
          name: 'featuresHeading',
        },
        {
          type: 'array',
          name: 'featuresList',
          label: 'Enter Details Of Features List',
          fields: [
            {
              type: 'text',
              name: 'listHeading',
              label: 'Enter Heading For Features',
            },
            {
              type: 'text',
              name: 'listDescription',
              label: 'Enter Description For Features',
            },
          ],
        },
      ],
    },

    // Ultimate Performance
    {
      type: 'group',
      name: 'performance',
      label: 'Enter Content For Ultimate Performance Section',
      fields: [
        {
          type: 'text',
          name: 'performanceHeading',
          label: 'Enter Content For Performance Section Heading.',
        },
        {
          type: 'text',
          name: 'performanceSubHeadingOne',
          label: 'Enter Content For Performance Section Sub Heading One.',
        },
        {
          type: 'text',
          name: 'performanceSubHeadingTwo',
          label: 'Enter Content For Performance Section Sub Heading Two.',
        },
        {
          type: 'text',
          name: 'performanceDescription',
          label: 'Enter Content For Performance Section Description.',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'performanceBgImage',
          label: 'Upload Image For Performance Section.',
        },
      ],
    },

    // Battery Brand
    {
      type: 'group',
      name: 'batteryBrand',
      label: 'Enter Content For Battery Brand Section',
      fields: [
        {
          type: 'text',
          name: 'batteryBrandHeading',
          label: 'Enter Content For Battery Brand Heading.',
        },
        {
          type: 'text',
          name: 'batteryBrandSubHeading',
          label: 'Enter Content For Battery Brand Sub Heading Section.',
        },
        {
          type: 'text',
          name: 'batteryBrandDescription',
          label: 'Enter Content For Battery Brand Section Description.',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'batteryBrandDesktopBgImage',
          label: 'Upload Desktop Image For Battery Brand Section.',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'batteryBrandMobileBgImage',
          label: 'Upload Mobile Image For Battery Brand Section.',
        },
      ],
    },

    // Diverse Products
    {
      type: 'group',
      name: 'products',
      label: 'Enter Content For Diversed Products Section',
      fields: [
        {
          type: 'text',
          name: 'productsHeading',
          label: 'Enter Content For Diversed Products Section Heading.',
        },
        {
          type: 'text',
          name: 'productSubHeading',
          label: 'Enter Content For Diversed Products Section Sub Heading.',
        },
        {
          type: 'text',
          name: 'productDescription',
          label: 'Enter Content For Diversed Products Section Description.',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'productsDesktopBgImage',
          label: 'Upload Desktop Image For Diversed Products Section.',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'productsMobileBgImage',
          label: 'Upload Mobile Image For Diversed Products Section.',
        },
      ],
    },

    // Year Slider
    {
      type: 'group',
      name: 'slider',
      label: 'Enter Content For Year Slider',
      fields: [
        {
          type: 'upload',
          label: 'Upload Desktop Bg Image',
          relationTo: 'bannerMedia',
          name: 'bgDesktopImage',
        },
        {
          type: 'upload',
          label: 'Upload Mobile Bg Image',
          relationTo: 'bannerMedia',
          name: 'bgMobileImage',
        },
        {
          type: 'array',
          name: 'list',
          label: 'Enter Details For Year Slider',
          fields: [
            {
              type: 'upload',
              label: 'Upload Desktop Bg Image',
              relationTo: 'bannerMedia',
              name: 'DesktopImage',
            },
            {
              type: 'upload',
              label: 'Upload Mobile Bg Image',
              relationTo: 'bannerMedia',
              name: 'MobileImage',
            },
            {
              type: 'text',
              name: 'year',
              label: 'Enter Content For Slider Year.',
            },
            {
              type: 'text',
              name: 'title',
              label: 'Enter Content For Slider Title.',
            },
            {
              type: 'richText',
              name: 'desc',
              label: 'Enter Content For Slider Description.',
              editor: lexicalEditor({
                features: () => [BoldFeature(), FixedToolbarFeature()],
              }),
            },
          ],
        },
      ],
    },

    // Decades Section
    {
      type: 'group',
      name: 'decades',
      label: 'Enter Content in Decades Section',
      fields: [
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'bgImage',
          label: 'Upload Image For Since Decades Section',
        },
        {
          type: 'text',
          name: 'decadesHeading',
          label: 'Enter Content For Decades Heading',
        },
        {
          type: 'text',
          name: 'decadesSubHeading',
          label: 'Enter Content For Decades Sub Heading',
        },
        {
          type: 'textarea',
          name: 'decadesDescription',
          label: 'Enter Content For Decades Description',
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
          Field: 'src/collections/Buttons/Publish/AboutUs/PoweringProcessPagePublishButton.tsx',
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
