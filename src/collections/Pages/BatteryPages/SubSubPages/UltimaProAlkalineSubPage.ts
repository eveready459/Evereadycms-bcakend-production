import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  BoldFeature,
  FixedToolbarFeature,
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

export const UltimaProAlkalineSubPage: CollectionConfig = {
  slug: 'ultimaProAlkalineSubPage',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Ultima Battery Sub-Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'ultimaProAlkalineSubPage' }),
    read: Readpermission({ collection: 'ultimaProAlkalineSubPage' }),
    update: Updatepermission({ collection: 'ultimaProAlkalineSubPage' }),
    delete: Deletepermission({ collection: 'ultimaProAlkalineSubPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'ultimaProAlkalineSubPage',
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
          collection: 'ultimaProAlkalineSubPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'ultimaProAlkalineSubPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'ultimaProAlkalineSubPage',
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
          label: 'Desktop Banner Image',
          relationTo: 'bannerMedia',
          required: true,
          admin: {
            appearance: 'drawer',
          },
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
        },
        {
          type: 'relationship',
          name: 'mobile',
          label: 'Mobile Banner Image',
          relationTo: 'bannerMedia',
          required: true,
          admin: {
            appearance: 'drawer',
          },
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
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
          name: 'heading',
          type: 'text',
          label: 'Heading',
        },
        {
          name: 'points',
          label: 'Campaign Details',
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

    // Filter Section
    {
      type: 'group',
      name: 'filters',
      label: 'Select Different Filters in Uniross Rechargeable Battery Page',
      fields: [
        // Product Heading Color
        {
          type: 'select',
          name: 'color',
          label: 'Select Product Heading Color',
          options: [
            {
              label: 'Black',
              value: '000',
            },
            {
              label: 'White',
              value: 'fff',
            },
            {
              label: 'Red',
              value: 'EE1C25',
            },
          ],
        },

        // Product Desc Color
        {
          type: 'select',
          name: 'descColor',
          label: 'Select Product Desc Color',
          options: [
            {
              label: 'Black',
              value: '000',
            },
            {
              label: 'White',
              value: 'fff',
            },
            {
              label: 'Red',
              value: 'EE1C25',
            },
          ],
        },

        // Product Card Bg Image For Normal Products
        {
          name: 'normalProductBg',
          relationTo: 'media',
          type: 'upload',
          label: 'Enter Normal Products Background Image',
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
        },

        // Product Card Bg Image For Large Products
        {
          name: 'largeProductBg',
          relationTo: 'media',
          type: 'upload',
          label: 'Enter Large Products Background Image',
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
        },

        // Select Product Type Form Product List
        {
          type: 'relationship',
          relationTo: 'productTypes',
          name: 'productTypeList',
          label: 'Select Product Type Whose filter You Wish To Display',
          required: true,
        },

        // Select Battery Product Type
        {
          type: 'relationship',
          relationTo: 'batteryProductTypes',
          name: 'productBatteryType',
          label: 'Select Battery Product Type',
          filterOptions: async (options) => {
            const data = options?.data?.filters as { productTypeList?: string } | undefined
            if (!data?.productTypeList) return false

            const localPayload = await getPayload({ config })

            const result = await localPayload.find({
              collection: 'batteryProductTypes',
              where: {
                productType: { equals: data?.productTypeList },
                status: { equals: 'ACTIVE' },
              },
              depth: 0,
            })

            const categoryIDs = result.docs.map((doc) => doc.id)

            return {
              id: { in: categoryIDs },
            }
          },
        },
        // Select Product Type Form Product List
        {
          type: 'relationship',
          relationTo: 'productSubCategory',
          name: 'productSubCategory',
          label: 'Select Battery Product Sub Category Whose Products You Wish To Display',
          required: true,
          filterOptions: async (options) => {
            const data = options?.data?.filters as { productTypeList?: string } | undefined
            if (!data?.productTypeList) return false

            const localPayload = await getPayload({ config })

            const result = await localPayload.find({
              collection: 'productSubCategory',
              where: {
                productType: { equals: data?.productTypeList },
                status: { equals: 'ACTIVE' },
              },
              depth: 0,
              limit: 0,
            })
            const categoryIDs = result.docs.map((doc) => doc.id)

            return {
              id: { in: categoryIDs },
            }
          },
        },

        // Filter By Size
        // Checkbox To Enable Or Disable Uniross Rechargeable Battery  Product Filter By Size
        {
          type: 'checkbox',
          name: 'enableSize',
          label: 'Enable Uniross Rechargeable Battery Product Size Filter?',
        },

        // Enter Uniross Rechargeable Battery Product Size  Filter Name
        {
          type: 'text',
          name: 'sizeFilterName',
          label: 'Enter Carbon Zin Battery Product Size Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableSize && siblingData?.productTypeList
            },
          },
        },

        // Select Uniross Rechargeable Battery Product Size Options You Wish To Display
        {
          type: 'array',
          name: 'productSizeLists',
          label: 'Select Uniross Rechargeable Battery Product Size Options You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableSize && siblingData?.productTypeList
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'productSize',
              name: 'sizeList',
              label: 'Select Product Size For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as { productTypeList?: string } | undefined
                if (!data?.productTypeList) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'productSize',
                  where: {
                    productType: { equals: data?.productTypeList },
                    status: { equals: 'ACTIVE' },
                  },
                  depth: 0,
                  limit: 0,
                })
                const categoryIDs = result.docs.map((doc) => doc.id)

                return {
                  id: { in: categoryIDs },
                }
              },
            },
          ],
        },

        // Filter By Shelf Life
        // Checkbox To Enable Or Disable Uniross Rechargeable Battery Product Shelf Life Filter
        {
          type: 'checkbox',
          name: 'enableShelfLife',
          label: 'Enable Uniross Rechargeable Battery Product Shelf Life Filter?',
        },

        // Enter Uniross Rechargeable Battery Product Shelf Life Filter Name
        {
          type: 'text',
          name: 'shelfLifeFilterName',
          label: 'Enter Uniross Rechargeable Battery Product Shelf Life Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableShelfLife && siblingData?.productTypeList
            },
          },
        },

        // Select Uniross Rechargeable Battery Product Shelf life Filter Range
        {
          type: 'group',
          name: 'shelfLifeLists',
          label: 'Select Uniross Rechargeable Battery Product Watt Types You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableShelfLife
            },
          },
          fields: [
            {
              type: 'number',
              name: 'minShelfLife',
              label: 'Enter Minimum Shelf Life Range For Filter',
            },
            {
              type: 'number',
              name: 'maxShelfLife',
              label: 'Enter Maximum Shelf Life Range For Filter',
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
          Field:
            'src/collections/Buttons/Publish/Batteries/UltimaProAlkalineSubPagePublishButton.tsx',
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
