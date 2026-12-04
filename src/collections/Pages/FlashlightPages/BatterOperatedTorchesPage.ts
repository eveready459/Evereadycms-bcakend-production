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

export const BatterOperatedTorchesPage: CollectionConfig = {
  slug: 'batteryOperatedTorchesPage',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Flashlight Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'batteryOperatedTorchesPage' }),
    read: Readpermission({ collection: 'batteryOperatedTorchesPage' }),
    update: Updatepermission({ collection: 'batteryOperatedTorchesPage' }),
    delete: Deletepermission({ collection: 'batteryOperatedTorchesPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'batteryOperatedTorchesPage',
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
          collection: 'batteryOperatedTorchesPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'batteryOperatedTorchesPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'batteryOperatedTorchesPage',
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

    // Sub Hero Section
    {
      type: 'group',
      name: 'subHero',
      label: 'Enter Content For Sub Hero Section.',
      fields: [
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
          type: 'text',
          name: 'description',
          label: 'Enter Description',
        },
      ],
    },

    // Usage Section
    {
      name: 'usage',
      label: 'Enter Different Usages',
      type: 'group',
      fields: [
        {
          name: 'heading',
          type: 'text',
          label: 'Heading',
        },
        {
          name: 'points',
          label: 'Usage Details',
          type: 'array',
          fields: [
            {
              name: 'image',
              type: 'upload',
              relationTo: 'bannerMedia',
              label: 'Background Image',
              filterOptions: {
                mimeType: { contains: 'image' },
              },
            },
            {
              type: 'richText',
              name: 'heading',
              label: 'Enter Heading',
              editor: lexicalEditor({
                features: () => [BoldFeature(), FixedToolbarFeature()],
              }),
            },
            {
              type: 'textarea',
              name: 'description',
              label: 'Enter Description',
            },
          ],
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

    // Filter Section
    {
      type: 'group',
      name: 'filters',
      label: 'Select Different Filters in Battery Operated Torches Sub Page',
      fields: [
        // Product Card Color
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

        // Select Product Brand Whose Products You Wish To Display
        {
          type: 'relationship',
          relationTo: 'productBrand',
          name: 'productBrand',
          label: 'Select Product Brand Whose products You Wish To Display',
          required: true,
          hasMany: true,
          filterOptions: async (options) => {
            const data = options?.data?.filters as { productTypeList?: string } | undefined
            if (!data?.productTypeList) return false

            const localPayload = await getPayload({ config })

            const result = await localPayload.find({
              collection: 'productBrand',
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

        // Select Product Charging Type Whose Products You Wish To Display
        {
          type: 'relationship',
          relationTo: 'productChargingType',
          name: 'productChargingType',
          label: 'Select Product Charging Type Whose products You Wish To Display',
          required: true,
          filterOptions: async (options) => {
            const data = options?.data?.filters as
              | { productTypeList?: string; productBrand?: string }
              | undefined
            if (!data?.productTypeList || !data?.productBrand) return false

            const localPayload = await getPayload({ config })

            const result = await localPayload.find({
              collection: 'productChargingType',
              where: {
                productType: { equals: data?.productTypeList },
                productsBrand: { in: data?.productBrand },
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

        // By Product Size

        // Enter Flashlight Product Size Filter Name

        {
          type: 'checkbox',
          name: 'enableSize',
          label: 'Enable Flashlight Prduct Size Filter?',
        },

        // Enter Product Size  Filter Name
        {
          type: 'text',
          name: 'sizeFilterName',
          label: 'Enter Product Size Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypeList &&
                siblingData?.enableSize &&
                siblingData?.productBrand &&
                siblingData?.productChargingType
              )
            },
          },
        },

        // Select Flashlight Product Size Options You Wish To Display
        {
          type: 'array',
          name: 'productSizeLists',
          label: 'Select Product Size Options You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypeList &&
                siblingData?.enableSize &&
                siblingData?.productChargingType &&
                siblingData?.productBrand
              )
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'productSize',
              name: 'sizeList',
              label: 'Select Product Size For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as
                  | {
                      productTypeList?: string
                      productBrand?: string
                      productChargingType: string
                    }
                  | undefined

                if (!data?.productTypeList) return false
                if (!data?.productBrand) return false
                if (!data?.productChargingType) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'productSize',
                  where: {
                    productType: { equals: data?.productTypeList },
                    productsBrand: { in: data?.productBrand },
                    productChargingType: { in: data?.productChargingType },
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
          ],
        },

        // By Product Source

        {
          type: 'checkbox',
          name: 'enablePowerSource',
          label: 'Enable Flashlight Prduct Power Source Filter?',
        },
        // Enter Flashlight Product Power Source Filter Name

        {
          type: 'text',
          name: 'powerSourceName',
          label: 'Enter Flashlight Product Power Source Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypeList &&
                siblingData?.productChargingType &&
                siblingData?.enablePowerSource
              )
            },
          },
        },

        // Select Flashlight Power Source Filter Options You Wish To Display
        {
          type: 'array',
          name: 'productPowerSourceLists',
          label: 'Select Flashlight Product Power Source Options You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypeList &&
                siblingData?.enablePowerSource &&
                siblingData?.productChargingType
              )
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'productPowerSource',
              name: 'powerSourceList',
              label: 'Select Flashlight Power Source Options Sub Filter Options For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as
                  | {
                      productTypeList?: string
                      productChargingType: string
                    }
                  | undefined

                if (!data?.productTypeList) return false
                if (!data?.productChargingType) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'productPowerSource',
                  where: {
                    productType: { equals: data?.productTypeList },
                    productChargingType: { in: data?.productChargingType },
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
            'src/collections/Buttons/Publish/Flashlights/BatteryOperatedTorchesPagePublishButton.tsx',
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
