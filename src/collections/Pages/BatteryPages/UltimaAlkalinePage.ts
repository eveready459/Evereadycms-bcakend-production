import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const UltimaAlkalinePage: CollectionConfig = {
  slug: 'ultimaAlkalinePage',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Battery Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'ultimaAlkalinePage' }),
    read: Readpermission({ collection: 'ultimaAlkalinePage' }),
    update: Updatepermission({ collection: 'ultimaAlkalinePage' }),
    delete: Deletepermission({ collection: 'ultimaAlkalinePage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'ultimaAlkalinePage',
          depth: 9,
          limit: 1,
          where: {
            published: { equals: 'published' },
          },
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
          collection: 'ultimaAlkalinePage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'ultimaAlkalinePage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'ultimaAlkalinePage',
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
      label: 'Banner Details',
      name: 'bannerDetails',
      type: 'group',
      required: true,
      fields: [
        {
          type: 'relationship',
          name: 'desktop',
          label: 'Desktop Banner Image or Video',
          relationTo: 'banner',
          required: true,
          admin: {
            appearance: 'drawer',
          },
          filterOptions: () => ({
            status: { equals: 'ACTIVE' },
          }),
        },
        {
          type: 'relationship',
          name: 'mobile',
          label: 'Mobile Banner Image or Video',
          relationTo: 'banner',
          required: true,
          admin: {
            appearance: 'drawer',
          },
          filterOptions: () => ({
            status: { equals: 'ACTIVE' },
          }),
        },
      ],
    },

    // Ultima Battery Features
    {
      name: 'batteryFeatures',
      label: 'Battery Features Section',
      type: 'group',
      fields: [
        {
          name: 'heading',
          label: 'Section Heading',
          type: 'richText',
          editor: lexicalEditor({
            features: () => [
              BoldFeature(),
              ItalicFeature(),
              LinkFeature(),
              ParagraphFeature(),
              UnorderedListFeature(),
              OrderedListFeature(),
              FixedToolbarFeature(),
              HeadingFeature(),
            ],
          }),
        },
        {
          name: 'description',
          label: 'Section Description',
          type: 'text',
        },
        {
          type: 'array',
          name: 'features',
          label: 'Feature Items',
          fields: [
            {
              name: 'icon',
              type: 'upload',
              relationTo: 'bannerMedia',
              label: 'Feature Icon',
            },
            {
              name: 'title',
              type: 'richText',
              label: 'Feature Title',
              editor: lexicalEditor({
                features: () => [BoldFeature(), FixedToolbarFeature()],
              }),
            },
            {
              name: 'description',
              type: 'text',
              label: 'Feature Description',
            },
          ],
        },
      ],
    },

    // Campaign Section
    {
      name: 'campaign',
      label: 'Campaign Section',
      type: 'group',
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

    // Choose Ultima
    {
      type: 'group',
      name: 'chooseReasons',
      label: 'Why Choose Ultima',
      fields: [
        {
          name: 'heading',
          label: 'Section Heading',
          type: 'richText',
          editor: lexicalEditor({
            features: () => [BoldFeature(), FixedToolbarFeature()],
          }),
        },
        {
          name: 'bgImage',
          label: 'Upload Background Image',
          type: 'upload',
          relationTo: 'bannerMedia',
          filterOptions: {
            mimeType: { contains: 'image' },
          },
        },
        {
          type: 'text',
          name: 'note',
          label: 'Enter Note For Images',
        },
        {
          type: 'array',
          name: 'reasons',
          label: 'Reasons',
          fields: [
            {
              type: 'upload',
              relationTo: 'iconMedia',
              name: 'icon',
              label: 'Reason Icon',
            },
            {
              type: 'upload',
              relationTo: 'productsMedia',
              name: 'image',
              label: 'Battery Image',
            },
            {
              type: 'array',
              name: 'points',
              label: 'Reason Points',
              fields: [
                {
                  name: 'title',
                  label: 'Point Title',
                  type: 'richText',
                  editor: lexicalEditor({
                    features: () => [BoldFeature(), FixedToolbarFeature()],
                  }),
                },
                {
                  name: 'description',
                  label: 'Point Description',
                  type: 'text',
                },
              ],
            },
          ],
        },
      ],
    },

    // Battery Usages
    {
      type: 'group',
      name: 'batteryUsages',
      label: 'Battery Usages Section',
      fields: [
        {
          name: 'heading',
          label: 'Section Heading',
          type: 'richText',
          editor: lexicalEditor({
            features: () => [BoldFeature(), FixedToolbarFeature()],
          }),
        },
        {
          name: 'description',
          type: 'text',
          label: 'Section Description',
        },
        {
          type: 'array',
          name: 'items',
          label: 'Usage Items',
          fields: [
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'image',
              label: 'Usage Image',
            },
            {
              type: 'text',
              name: 'title',
              label: 'Usage Title',
            },
          ],
        },
      ],
    },

    // Battery Type
    {
      type: 'group',
      name: 'batteryTypes',
      label: 'Battery Types Section',
      fields: [
        {
          type: 'text',
          name: 'title',
          label: 'Section Title',
        },
        {
          type: 'text',
          name: 'subtitle',
          label: 'Section Subtitle',
        },
        {
          type: 'text',
          name: 'description',
          label: 'Section Description',
        },
        {
          type: 'array',
          name: 'types',
          label: 'Battery Types',
          fields: [
            {
              type: 'upload',
              relationTo: 'iconMedia',
              name: 'durationIcon',
              label: 'Battery Duration Icon',
            },
            {
              type: 'text',
              name: 'name',
              label: 'Battery Name',
            },
            {
              type: 'text',
              name: 'description',
              label: 'Battery Description',
            },
            {
              type: 'array',
              name: 'features',
              label: 'Battery Features',
              fields: [
                {
                  type: 'upload',
                  relationTo: 'iconMedia',
                  name: 'icon',
                  label: 'Feature Icon',
                },
                {
                  type: 'text',
                  name: 'text',
                  label: 'Feature Description',
                },
              ],
            },
            {
              type: 'upload',
              name: 'image',
              relationTo: 'productsMedia',
              label: 'Battery Image',
            },
            {
              type: 'checkbox',
              name: 'linkType',
              label: 'Is This an Internal Link?',
              defaultValue: true,
            },
            {
              type: 'text',
              name: 'button',
              label: 'Button Text',
            },
            {
              type: 'text',
              name: 'link',
              label: 'Redirect Link',
              validate: (
                value: string | string[] | null | undefined,
                { siblingData }: { siblingData?: any },
              ): string | true => {
                const isInternal = siblingData?.linkType ?? true
                const linkValue = siblingData?.link

                if (!linkValue || typeof linkValue !== 'string') {
                  return 'Link is required'
                }

                if (isInternal) {
                  if (!linkValue.startsWith('/')) {
                    return 'Internal links must start with a forward slash (e.g., /about-us)'
                  }
                } else {
                  const isValid = /^https:\/\/.+/.test(linkValue)
                  if (!isValid) {
                    return 'External URLs must start with https://'
                  }
                }
                return true
              },
            },
          ],
        },
      ],
    },

    // Social Section
    {
      type: 'group',
      label: 'Social Section',
      name: 'social',
      //required: true,
      fields: [
        {
          type: 'text',
          label: 'Heading Title1',
          name: 'title1',
          //required: true,
        },
        {
          type: 'text',
          label: 'Heading Title2',
          name: 'title2',
          //required: true,
        },
        {
          type: 'array',
          name: 'socialworld',
          label: 'Featured Social Messages',
          //required: true,
          fields: [
            {
              type: 'upload',
              relationTo: 'media',
              name: 'img',
              label: 'Select Image',
              //required: true,
              filterOptions: {
                mimeType: { contains: 'image' },
              },
            },
            {
              type: 'relationship',
              relationTo: 'social-media',
              name: 'socialmedia',
              label: 'Select Social Media Icon',
              //required: true,
              admin: {
                appearance: 'drawer',
              },
              filterOptions: () => ({
                status: { equals: 'ACTIVE' },
              }),
            },
            {
              type: 'upload',
              relationTo: 'media',
              name: 'bgmedia',
              label: 'Select Background Video',
              //required: true,
              filterOptions: {
                mimeType: { contains: 'video' },
              },
            },
          ],
        },
      ],
    },

    // FAQ Section
    {
      type: 'group',
      name: 'faqSection',
      label: 'FAQ Section',
      fields: [
        {
          name: 'heading',
          label: 'FAQ Heading',
          type: 'text',
        },
        {
          name: 'items',
          label: 'FAQ Items',
          type: 'array',
          fields: [
            {
              type: 'text',
              name: 'question',
              label: 'Question',
            },
            {
              name: 'answer',
              label: 'Answer',
              type: 'richText',
              editor: lexicalEditor({
                features: () => [
                  BoldFeature(),
                  ItalicFeature(),
                  LinkFeature(),
                  ParagraphFeature(),
                  UnorderedListFeature(),
                  OrderedListFeature(),
                  FixedToolbarFeature(),
                ],
              }),
            },
          ],
        },
      ],
    },

    // New Launches Section
    {
      type: 'relationship',
      label: 'New Launches Section',
      name: 'newLaunches',
      required: true,
      relationTo: 'newLaunches',
      filterOptions: {
        status: { equals: 'ACTIVE' },
      },
    },

    // Search Keywords
    {
      type: 'textarea',
      name: 'keywords',
      label: 'Enter Keywords For Search Keywords',
    },

    // Publish Status (Hidden)
    {
      type: 'select',
      name: 'published',
      label: 'Page Status',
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
        description: 'Only one page can be published at a time.',
      },
    },

    // Publish Button UI
    {
      type: 'ui',
      name: 'publishControl',
      label: 'Publish Page',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/Publish/Batteries/UltimaAlkalinePagePublishButton.tsx',
        },
      },
    },

    // Back Button UI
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
