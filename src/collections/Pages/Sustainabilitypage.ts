import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const SustainabilityPages: CollectionConfig = {
  slug: 'sustainabilityPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'sustainabilityPage' }),
    read: Readpermission({ collection: 'sustainabilityPage' }),
    update: Updatepermission({ collection: 'sustainabilityPage' }),
    delete: Deletepermission({ collection: 'sustainabilityPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'sustainabilityPage',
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
          collection: 'sustainabilityPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'sustainabilityPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'sustainabilityPage',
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
    // Heo Banner Section
    {
      type: 'group',
      label: 'About Section',
      name: 'aboutBannerSection',
      fields: [
        {
          type: 'text',
          name: 'titleOne',
          label: 'Enter Content For Title One',
          // required: true,
        },
        {
          type: 'text',
          name: 'titleTwo',
          label: 'Enter Content For Title Two',
          // required: true,
        },
        {
          type: 'text',
          name: 'Heading',
          label: 'Enter Content For Heading',
          // required: true,
        },
        {
          type: 'textarea',
          name: 'description',
          label: 'Enter Content For Description',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'backgroundImage',
          label: 'Background Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'backgroundImageMobile',
          label: 'Background Image For Mobile',
          // required: true,
        },
      ],
    },

    // Features Section
    {
      name: 'features',
      type: 'group',
      label: 'Enter Content For Features Section',
      fields: [
        {
          type: 'text',
          name: 'heading',
          label: 'Enter Content For Features Section',
        },
        {
          type: 'textarea',
          name: 'description',
          label: 'Enter Description For Features Section',
        },
        {
          type: 'array',
          name: 'points',
          label: 'Enter Feature Points',
          fields: [
            {
              type: 'text',
              name: 'heading',
              label: 'Enter Heading',
            },
            {
              type: 'text',
              name: 'description',
              label: 'Enter Feature Point Description',
            },
          ],
        },
        {
          type: 'array',
          name: 'documents',
          label: 'Upload CSR Documents',
          fields: [
            {
              type: 'text',
              name: 'button',
              label: 'Enter Content For Button',
            },
            {
              type: 'upload',
              name: 'document',
              label: 'Upload Document For CSR Policy Button',
              relationTo: 'document',
            },
          ],
        },
      ],
    },

    // CSR Committee
    {
      type: 'group',
      name: 'csr',
      label: 'Enter Content For CSR Committee',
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
          name: 'description',
          label: 'Enter Content For Description',
        },
        {
          type: 'array',
          name: 'csrPoints',
          label: 'Enter Details For CSR Points',
          fields: [
            {
              type: 'upload',
              name: 'image',
              label: 'Upload Image',
              relationTo: 'bannerMedia',
            },
            {
              type: 'text',
              name: 'name',
              label: 'Enter Name',
            },
            {
              type: 'text',
              name: 'designation',
              label: 'Enter Designation',
            },
          ],
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'desktopImage',
          label: 'Upload Background Desktop Image',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'mobileImage',
          label: 'Upload Background Mobile Image',
        },
      ],
    },

    // CSR Initiatives
    {
      type: 'group',
      name: 'csrInitiatives',
      label: 'Enter Content For CSR Initiatives',
      fields: [
        {
          type: 'text',
          name: 'headingOne',
          label: 'Enter Content For Heading One',
        },
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Enter Content For Heading One',
        },
        {
          type: 'array',
          name: 'projects',
          label: 'Enter Project Details',
          fields: [
            {
              type: 'text',
              name: 'name',
              label: 'Enter Project Name',
            },
            {
              type: 'text',
              name: 'descHead',
              label: 'Enter Project Description Heading',
            },
            {
              type: 'text',
              name: 'description',
              label: 'Enter Project Description',
            },
            {
              type: 'text',
              name: 'url',
              label: 'Enter Project URL',
            },

            {
              type: 'upload',
              relationTo: 'bannerMedia',
              label: 'Upload Project Thumbnail Image',
              name: 'image',
            },
            {
              type: 'array',
              name: 'projectImages',
              label: 'Upload Multiple Images For Projects',
              fields: [
                {
                  type: 'upload',
                  name: 'images',
                  label: 'Upload Multiple Images For Projects',
                  relationTo: 'bannerMedia',
                },
              ],
            },
          ],
        },
      ],
    },

    // Gallery Section
    {
      type: 'group',
      name: 'gallerySection',
      label: 'Enter Content For Gallery Section',
      fields: [
        {
          type: 'text',
          name: 'heading',
          label: 'Enter Heading For Gallery Section',
        },
        {
          type: 'array',
          name: 'points',
          label: 'Enter Images For Gallery',
          fields: [
            {
              type: 'select',
              name: 'type',
              label: 'Select Media Type',
              options: [
                {
                  label: 'video',
                  value: 'video',
                },
                {
                  label: 'image',
                  value: 'image',
                },
              ],
            },
            {
              type: 'upload',
              name: 'thumbnail',
              label: 'UPload Thumbnail OR Image',
              relationTo: 'bannerMedia',
            },
            {
              type: 'upload',
              name: 'video',
              label: 'Upload Video',
              relationTo: 'bannerMedia',
              filterOptions: {
                mimeType: { contains: 'video' },
              },
            },
          ],
        },
      ],
    },

    // Quick Links Section
    {
      type: 'group',
      name: 'quickLinksSection',
      label: 'Quick Links Section',
      // required: true,
      fields: [
        {
          type: 'text',
          name: 'quickLinksHeadingOne',
          label: 'Quick Links Heading Part One',
          // required: true,
        },
        {
          type: 'text',
          name: 'quickLinksHeadingTwo',
          label: 'Quick Links Heading Part Two',
          // required: true,
        },
        {
          type: 'text',
          name: 'quickLinksDescription',
          label: 'Quick Links Description',
          // required: true,
        },
        {
          type: 'array',
          name: 'quickLinksList',
          label: 'List of Quick Links',
          fields: [
            {
              type: 'text',
              name: 'linkText',
              label: 'Link Text / Label',
              // required: true,
            },
            {
              type: 'upload',
              relationTo: 'document',
              name: 'linkDocument',
              label: 'Link URL or Path',
              // required: true,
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
          Field: 'src/collections/Buttons/Publish/SustainabilityPagePublishButton.tsx',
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
