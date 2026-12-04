import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const AboutusPages: CollectionConfig = {
  slug: 'aboutUsPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'aboutUsPage' }),
    read: Readpermission({ collection: 'aboutUsPage' }),
    update: Updatepermission({ collection: 'aboutUsPage' }),
    delete: Deletepermission({ collection: 'aboutUsPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'aboutUsPage',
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
          collection: 'aboutUsPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'aboutUsPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'aboutUsPage',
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
    // About Banner Section
    {
      type: 'group',
      label: 'About Section',
      name: 'aboutBannerSection',
      fields: [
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
          type: 'text',
          name: 'primaryHeading',
          label: 'Primary Heading',
          // required: true,
        },
        {
          type: 'text',
          name: 'secondaryHeading',
          label: 'Heading For H1',
          // required: true,
        },
        {
          type: 'textarea',
          name: 'banner_description',
          label: 'Description',
          // required: true,
        },
        {
          type: 'text',
          name: 'short_description',
          label: 'Short Description',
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
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'winnerImage',
          label: 'Winner Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'winnerImageMobile',
          label: 'Winner Image For Mobile',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'backgroundImageTwo',
          label: 'Upload Second Background Image For About Us Section.',
          // required: true,
        },
      ],
    },

    // About Banner Bottom Section
    {
      type: 'array',
      name: 'AboutBannerBottom',
      label: 'About Banner Bottom Detail',
      fields: [
        {
          type: 'text',
          name: 'aboutTitle',
          label: 'About Title',
        },
        {
          type: 'textarea',
          name: 'aboutDescriptio',
          label: 'About Description',
        },
      ],
    },

    // Launch of the Iconic Section
    {
      type: 'group',
      label: 'Launch of the Iconic Section',
      name: 'launchOfTheIconicSection',
      // required: true,
      fields: [
        {
          type: 'array',
          name: 'media',
          label: `Upload Image's & Video's For Launch Section`,
          fields: [
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'thumbnail',
              label: 'Upload Thumbnail Image',
              // required: true,
            },
            {
              name: 'video',
              type: 'upload',
              relationTo: 'bannerMedia',
              label: 'Upload Video File',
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
        {
          type: 'text',
          label: 'Launch Section Heading Part One',
          name: 'launchSectionHeadingOne',
          // required: true,
        },
        {
          type: 'text',
          label: 'Launch Section Heading Part Two',
          name: 'launchSectionHeadingTwo',
          // required: true,
        },
        {
          type: 'textarea',
          label: 'Launch Section Description',
          name: 'launchSectionDescription',
          // required: true,
        },
      ],
    },

    // Three Decades Section
    {
      type: 'group',
      label: 'Three Decades Section',
      name: 'threeDecadesSection',
      fields: [
        {
          type: 'text',
          label: 'Section Heading One',
          name: 'sectionHeadingOne',
          // required: true,
        },
        {
          type: 'text',
          label: 'Section Heading Two',
          name: 'sectionHeadingTwo',
          // required: true,
        },
        {
          type: 'richText',
          label: 'Section Description',
          name: 'sectionDescription',
          editor: lexicalEditor({
            features: () => [BoldFeature(), FixedToolbarFeature()],
          }),
          // required: true,
        },
      ],
    },

    // Video Slider Section
    {
      name: 'aboutVideoSlider',
      label: 'About Video Slider',
      type: 'array',
      fields: [
        {
          type: 'text',
          name: 'videoTitle',
          label: 'Upload Video Title',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'thumbnail',
          label: 'Thumbnail Image',
        },
        {
          name: 'video',
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Upload Video File',
          filterOptions: {
            mimeType: { contains: 'video' },
          },
        },
        {
          name: 'videoLink',
          type: 'text',
          label: 'Enter Youtube Video Embedded Link',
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

    // Give Me Red Section
    {
      type: 'group',
      label: 'Give Me Red Section',
      name: 'giveMeRedSection',
      fields: [
        {
          type: 'array',
          name: 'media',
          label: 'Upload Media',
          fields: [
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'images',
              label: 'Upload Image',
            },
          ],
        },
        {
          type: 'richText',
          label: 'Bottom Description',
          name: 'bottomDescription',
          editor: lexicalEditor({
            features: ({ defaultFeatures }) => [...defaultFeatures, FixedToolbarFeature()],
          }),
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
          Field: 'src/collections/Buttons/Publish/AboutUs/AboutUsPagePublishButton.tsx',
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
