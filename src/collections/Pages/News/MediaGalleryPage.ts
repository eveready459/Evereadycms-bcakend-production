import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const MediaGalleryPage: CollectionConfig = {
  slug: 'mediaGalleryPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'News Sub Sections',
  },
  access: {
    create: Createpermission({ collection: 'mediaGalleryPage' }),
    read: Readpermission({ collection: 'mediaGalleryPage' }),
    update: Updatepermission({ collection: 'mediaGalleryPage' }),
    delete: Deletepermission({ collection: 'mediaGalleryPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'mediaGalleryPage',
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
          collection: 'mediaGalleryPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'mediaGalleryPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'mediaGalleryPage',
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
          type: 'text',
          name: 'titleOne',
          label: 'Banner Title One',
          // required: true,
        },
        {
          type: 'text',
          name: 'titleTwo',
          label: 'Banner Title Two',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'desktopImage',
          label: 'Upload Desktop Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'mobileImage',
          label: 'Upload Mobile Image',
          // required: true,
        },
      ],
    },

    // Partners Meet
    {
      type: 'group',
      label: `Enter Details For Partner's Meets Section`,
      name: 'partnersMeet',
      fields: [
        {
          name: 'heading',
          label: 'Enter Heading For Partners Meet Section.',
          type: 'text',
        },
        {
          name: 'description',
          label: 'Enter Description For Partners Meet Section.',
          type: 'text',
        },
        {
          name: 'points',
          label: 'Partner Meet Details',
          type: 'array',
          fields: [
            {
              name: 'thumbnailDesktop',
              type: 'upload',
              relationTo: 'bannerMedia',
              label: 'Thumbnail (Desktop)',
              filterOptions: {
                mimeType: { contains: 'image' },
              },
            },
            {
              name: 'thumbnailMobile',
              type: 'upload',
              relationTo: 'bannerMedia',
              label: 'Thumbnail (Mobile)',
              filterOptions: {
                mimeType: { contains: 'image' },
              },
            },
            {
              name: 'video',
              type: 'upload',
              relationTo: 'bannerMedia',
              label: 'Video',
              filterOptions: {
                mimeType: { contains: 'video' },
              },
            },
            {
              name: 'videoLink',
              type: 'text',
              label: 'Enter Youtube Video Link',
              validate: (
                value: string | string[] | null | undefined,
                { siblingData }: { siblingData?: any },
              ): string | true => {
                const video = siblingData?.video
                if (!value && !video) {
                  return 'You must either upload a video OR enter a YouTube link.'
                }

                if (value && video) {
                  return 'Please provide only one: either upload a video OR enter a YouTube link, not both.'
                }

                const isValid = typeof value === 'string' && /^https:\/\/.+/.test(value)
                if (value === undefined || value === '') {
                  return true
                }
                if (!isValid) {
                  return 'External URLs must start with https://'
                }
                return true
              },
            },
          ],
        },
      ],
    },

    // Logo & Product Clusters
    {
      type: 'group',
      name: 'clusters',
      label: 'Enter Content For Logo & Product Clusters Section',
      fields: [
        {
          name: 'heading',
          label: 'Enter Heading For Logo & Product Clusters Section.',
          type: 'text',
        },
        {
          name: 'description',
          label: 'Enter Description For Logo & Product Clusters Section.',
          type: 'text',
        },
        {
          type: 'array',
          name: 'points',
          label: 'Enter Points For Logo & Product Clusters Section',
          fields: [
            {
              type: 'text',
              name: 'title',
              label: 'Enter Title For Product Cluster',
            },
            {
              type: 'text',
              name: 'desciption',
              label: 'Enter Desciption For Product Cluster',
            },
            {
              type: 'upload',
              name: 'image',
              relationTo: 'bannerMedia',
              label: 'Upload Image For Product Cluster',
            },
            {
              type: 'upload',
              name: 'file',
              relationTo: 'document',
              label: 'Upload Document For Product Cluster',
            },
          ],
        },
      ],
    },

    // Our Events
    {
      type: 'group',
      name: 'events',
      label: 'Enter Content For Our Events Section',
      fields: [
        {
          name: 'heading',
          label: 'Enter Heading For Our Events Section.',
          type: 'text',
        },
        {
          name: 'description',
          label: 'Enter Description For Our Events Section.',
          type: 'text',
        },
        {
          type: 'array',
          name: 'points',
          label: 'Enter Points For Our Events Section',
          fields: [
            {
              type: 'text',
              name: 'desciption',
              label: 'Enter Desciption For Events',
            },
            {
              type: 'upload',
              name: 'image',
              relationTo: 'bannerMedia',
              label: 'Upload Image For Events',
            },
            {
              type: 'array',
              name: 'content',
              label: 'Enter Content For Events Points',
              fields: [
                {
                  type: 'textarea',
                  name: 'contentPoints',
                  label: 'Enter Contents',
                },
              ],
            },
            {
              type: 'checkbox',
              defaultValue: false,
              name: 'enableSecondContent',
              label: 'Enable Second Content Column',
            },
            {
              type: 'group',
              name: 'SecondContent',
              label: 'Enter Second Section Contet For Event Points',
              admin: {
                condition: (_, siblingData) => {
                  return !!siblingData?.enableSecondContent
                },
              },
              fields: [
                {
                  type: 'upload',
                  name: 'SecondContentImage',
                  relationTo: 'media',
                  label: 'Upload Image',
                },
                {
                  type: 'array',
                  name: 'SecondContentPoints',
                  label: 'Enter Points',
                  fields: [
                    {
                      type: 'text',
                      name: 'SecondContentSubPoints',
                      label: 'Enter Points',
                    },
                  ],
                },
              ],
            },
            {
              type: 'array',
              name: 'images',
              label: 'Enter Images',
              fields: [
                {
                  type: 'upload',
                  relationTo: 'media',
                  name: 'mediaImages',
                  label: 'Upload Media Images',
                },
              ],
            },
          ],
        },
      ],
    },

    // Media Gallery Queries
    {
      type: 'group',
      name: 'queries',
      label: 'Enter Content For Media Gallery Queries',
      fields: [
        {
          type: 'text',
          name: 'heading',
          label: 'Enter Heading One',
        },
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
          type: 'text',
          name: 'number',
          label: 'Enter Contact Number',
        },
        {
          type: 'email',
          name: 'email',
          label: 'Enter Email Id',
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
          Field: 'src/collections/Buttons/Publish/MediaGalleryPagePublishButton.tsx',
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
