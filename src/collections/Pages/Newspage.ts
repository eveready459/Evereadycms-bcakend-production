import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const NewsPages: CollectionConfig = {
  slug: 'newsPage',
  admin: {
    defaultColumns: ['details.year', 'published', 'id'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'newsPage' }),
    read: Readpermission({ collection: 'newsPage' }),
    update: Updatepermission({ collection: 'newsPage' }),
    delete: Deletepermission({ collection: 'newsPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'newsPage',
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
          collection: 'newsPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'newsPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'newsPage',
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
    // News Banner Section
    {
      type: 'group',
      label: 'New Baneer Section',
      name: 'newsBannerSection',
      fields: [
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'newsBannerImage',
          label: 'News Banner Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'newsBannerImageMobile',
          label: 'News Banner Image For Mobile',
          // required: true,
        },
      ],
    },
    // In the News List Section
    {
      type: 'group',
      name: 'intheNewsSection',
      label: 'In The News Section',
      fields: [
        {
          type: 'text',
          name: 'tabName',
          label: 'Tab Name',
          required: true,
        },
        {
          type: 'relationship',
          relationTo: 'inTheNews',
          name: 'intheNewsYearSection',
          label: 'Select In The News Year Data Section',
          hasMany: true,
          filterOptions: () => ({
            status: { equals: 'ACTIVE' },
          }),
          admin: {
            appearance: 'drawer',
          },
        },
      ],
    },
    // Press Release News List Section
    {
      type: 'group',
      name: 'pressNewsSection',
      label: 'Press Release News Section',
      fields: [
        {
          type: 'text',
          name: 'tabName',
          label: 'Tab Name',
          required: true,
        },
        {
          type: 'relationship',
          relationTo: 'pressReleases',
          name: 'pressReleaseSection',
          label: 'Select Press Release Year Data Selection',
          hasMany: true,
          filterOptions: () => ({
            status: { equals: 'ACTIVE' },
          }),
          admin: {
            appearance: 'drawer',
          },
        },
      ],
    },

    // MEDIA LIBRARY Section
    {
      type: 'group',
      label: 'Media Library Section',
      name: 'mediaLibrarySection',
      // required: true,
      fields: [
        {
          type: 'text',
          label: 'Media Heading',
          name: 'mediaPrimaryHeading',
          // required: true,
        },
        {
          type: 'text',
          label: 'Media Sub Heading',
          name: 'mediaSubHeading',
          // required: true,
        },
        {
          type: 'text',
          label: 'Enter Redirection Url For Media Library Page',
          name: 'url',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'MediaVideoFile',
          label: 'Video',
          filterOptions: {
            mimeType: { contains: 'video' },
          },
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'MediaThumbImage',
          label: 'Media Thumbnail',
          filterOptions: {
            mimeType: { contains: 'image' },
          },
        },
        {
          type: 'array',
          label: 'Media Library News List',
          name: 'mediaLibraryNewsList',
          fields: [
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'mediaImage',
              label: 'Image',
              filterOptions: {
                mimeType: { contains: 'image' },
              },
            },
            {
              type: 'text',
              label: 'Title',
              name: 'mediaSectionTitle',
              // required: true,
            },
            {
              type: 'textarea',
              label: 'Description',
              name: 'mediaSectionDescription',
              // required: true,
            },
            {
              type: 'upload',
              relationTo: 'document',
              name: 'mediaPdf',
              label: 'PDF Upload',
              filterOptions: {
                mimeType: { contains: 'application' },
              },
            },
          ],
        },
      ],
    },

    // FOR ALL MEDIA QUERIES Section
    {
      type: 'group',
      label: 'For All Media Queries Section',
      name: 'mediaQueries',
      fields: [
        {
          name: 'heading',
          label: 'Enter Section Heading',
          type: 'text',
        },
        {
          type: 'text',
          label: 'Name',
          name: 'queryName',
          // required: true,
        },
        {
          type: 'text',
          label: 'Designation',
          name: 'queryDesignation',
          // required: true,
        },
        {
          type: 'text',
          label: 'Contact No.',
          name: 'queryContactNo',
          // required: true,
        },
        {
          type: 'text',
          label: 'Email',
          name: 'queryEmail',
          // required: true,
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
          Field: 'src/collections/Buttons/Publish/NewsPagePublishButton.tsx',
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
