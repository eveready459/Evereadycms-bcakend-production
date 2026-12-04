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

export const EmergencyRange: CollectionConfig = {
  slug: 'emergencyRange',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Consumer Lighting Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'emergencyRange' }),
    read: Readpermission({ collection: 'emergencyRange' }),
    update: Updatepermission({ collection: 'emergencyRange' }),
    delete: Deletepermission({ collection: 'emergencyRange' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'emergencyRange',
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
          collection: 'emergencyRange',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'emergencyRange',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'emergencyRange',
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

    // H1 Heading
    {
      type: 'text',
      name: 'categoryHeadingOne',
      label: 'Category Heading For H1',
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
      label: 'Select Different Filters in Carbon Zinc Battery Page',
      fields: [
        // Product Card Color
        {
          type: 'select',
          name: 'color',
          label: 'Select Product Text Color',
          options: [
            {
              label: 'Black',
              value: '0000',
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
        // Select Consumer Lighting Category
        {
          type: 'relationship',
          relationTo: 'productCategory',
          label: 'Select Product Category of Lighting For Display',
          required: true,
          name: 'productCategory',
          filterOptions: async (options) => {
            const data = options?.data?.filters as { productTypeList?: string } | undefined
            if (!data?.productTypeList) return false

            const localPayload = await getPayload({ config })

            const result = await localPayload.find({
              collection: 'productCategory',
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
        // Select Consumer Lighting Sub Category Whose Products You Wish To Display
        {
          type: 'relationship',
          relationTo: 'productSubCategory',
          name: 'productSubCategory',
          label: 'Select Battery Product Sub Category Whose Products You Wish To Display',
          required: true,
          filterOptions: async (options) => {
            const data = options?.data?.filters as
              | { productTypeList?: string; productCategory?: string }
              | undefined
            if (!data?.productTypeList) return false
            if (!data?.productCategory) return false

            const localPayload = await getPayload({ config })

            const result = await localPayload.find({
              collection: 'productSubCategory',
              where: {
                productType: { equals: data?.productTypeList },
                productCategory: { equals: data?.productCategory },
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

        // Filter By Product Watt
        // Checkbox To Enable Or Disable Watt Filter
        {
          type: 'checkbox',
          name: 'enableWatt',
          label: 'Enable Cosumer Lighting Product Filter by Watt?',
        },
        // Enter Consumer Lighting  Product Shelf Life Filter Name
        {
          type: 'text',
          name: 'wattFilterName',
          label: 'Enter Cosumer Lighting Product Watt Filter Name?',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableWatt && siblingData?.productTypeList
            },
          },
        },
        // Select Consumer Lighting  Product Shelf life Filter Range
        {
          type: 'group',
          name: 'wattLists',
          label: 'Select Consumer Lighting Product Watt Filter Range To Sort Data',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableWatt
            },
          },
          fields: [
            {
              type: 'number',
              name: 'minWatt',
              label: 'Enter Minimum Watt Range For Filter',
            },
            {
              type: 'number',
              name: 'maxWatt',
              label: 'Enter Maximum Watt Range For Filter',
            },
          ],
        },

        // Consumer Lighting base
        // Checkbox To Enable Or Disable Consumer Lighting Products Base Filter
        {
          type: 'checkbox',
          name: 'enableProductBase',
          label: 'Enable Consumer Lighting Products Base Filter?',
        },
        // Enter Name For Consumer Lighting Products Charging Time Filter
        {
          type: 'text',
          name: 'productBaseFilterName',
          label: 'Enter Consumer Lighting Products Base Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductBase
            },
          },
        },
        // Select Lighting Products Categories You Wish To Display
        {
          type: 'array',
          name: 'productBaseList',
          label: 'Select Consumer Lighting Products Base Category You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductBase
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'lightingProductBase',
              name: 'baseList',
              label: 'Select Consumer Lighting Products Base Options For Display.',
            },
          ],
        },

        // Consumer Lighting Charging Time
        // Checkbox To Enable Or Disable Consumer Lighting Products Charging Time Filter
        {
          type: 'checkbox',
          name: 'enableProductChargingTime',
          label: 'Enable Consumer Lighting Products Charging Time Filter?',
        },
        // Enter Name For Consumer Lighting Products Charging Time Filter
        {
          type: 'text',
          name: 'productChargingTimeFilterName',
          label: 'Enter Consumer Lighting Products Charging Time Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductChargingTime
            },
          },
        },
        // Select Lighting Products Categories You Wish To Display
        {
          type: 'array',
          name: 'productChargingTimeList',
          label: 'Select Consumer Lighting Products Charging Time Category You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductChargingTime
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'lightingProductChargingTime',
              name: 'chargingTimeList',
              label: 'Select Consumer Lighting Products Charging Time Options For Display.',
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
            'src/collections/Buttons/Publish/Lighting/ConsumerLightingSubPages/EmergencyRangePagePublishButton.tsx',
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
