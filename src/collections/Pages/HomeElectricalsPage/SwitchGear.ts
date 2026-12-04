import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
export const SwitchGear: CollectionConfig = {
  slug: 'switchGear',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Home Electricals Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'switchGear' }),
    read: Readpermission({ collection: 'switchGear' }),
    update: Updatepermission({ collection: 'switchGear' }),
    delete: Deletepermission({ collection: 'switchGear' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'switchGear',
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
          collection: 'switchGear',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'switchGear',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'switchGear',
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

    // H1 Heading
    {
      type: 'text',
      name: 'categoryHeadingOne',
      label: 'Category Heading For H1',
    },

    // Filter Section
    {
      type: 'group',
      name: 'filters',
      label: 'Select Different Filters in Home Electrical Page',
      fields: [
        // Select Product Card Text Color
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

        // Normal Size Product BG Image
        {
          name: 'normalProductBg',
          relationTo: 'media',
          type: 'upload',
          label: 'Enter Normal Products Background Image',
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
        },

        // Large Size Product BG Image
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
          name: 'productTypelist',
          label: 'Select Product Type Whose filter You Wish To Display',
          required: true,
          admin: {
            placeholder: 'Select Product Category you Wish To Display.',
          },
        },
        // Product Category Filter
        {
          type: 'relationship',
          relationTo: 'productCategory',
          name: 'productCategory',
          label: 'Select Home Electrical Product Category For Display.',
          filterOptions: async (options) => {
            const data = options?.data?.filters as { productTypelist?: string } | undefined
            if (!data?.productTypelist) return false

            const localPayload = await getPayload({ config })

            const result = await localPayload.find({
              collection: 'productCategory',
              where: {
                productType: { equals: data?.productTypelist },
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

        // Product Switch Gear Filter
        // Checkbox To Enable Or Disable Home Electrical Switch Gear Filter
        {
          type: 'checkbox',
          name: 'enableProductSwitchGear',
          label: 'Enable Home Electrical Products Switch Gear Filter?',
        },
        // Enter Name For Home Electrical Products Switch Gear Filter
        {
          type: 'text',
          name: 'productSwitchGearFilterName',
          label: 'Enter Home Electrical Products Switch Gear Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductSwitchGear && siblingData?.productTypelist
            },
          },
        },
        // Select Home Electrical Products Switch Gear Options You Wish To Display
        {
          type: 'array',
          name: 'productSwitchGearList',
          label: 'Select Home Electrical Product Switch Gear Options You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductSwitchGear && siblingData?.productTypelist
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'homeElectricalsSwitchType',
              name: 'switchGearList',
              label: 'Select Home Electrical Product Switch Gear For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as
                  | { productTypelist?: string; productCategory?: string }
                  | undefined
                if (!data?.productTypelist || !data?.productCategory) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'homeElectricalsSwitchType',
                  where: {
                    productType: { equals: data?.productTypelist },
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
          ],
        },

        // Product Pole Type Filter
        // Checkbox To Enable Or Disable Home Electrical Products Sub Category Filter
        {
          type: 'checkbox',
          name: 'enableProductPoleType',
          label: 'Enable Home Electrical Products Pole Type Filter?',
        },
        // Enter Name For Home Electrical Products Pole Type Filter
        {
          type: 'text',
          name: 'productPoleTypeFilterName',
          label: 'Enter Home Electrical Products Pole Type Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductPoleType && siblingData?.productTypelist
            },
          },
        },
        // Select Home Electrical Products Categories You Wish To Display
        {
          type: 'array',
          name: 'productPoleTypeList',
          label: 'Select Product Pole Type List Options You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductPoleType && siblingData?.productTypelist
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'homeElectricalsPoleType',
              name: 'poleTypeList',
              label: 'Select Home Electrical Product Pole Type Lists For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as { productTypelist?: string } | undefined
                if (!data?.productTypelist) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'homeElectricalsPoleType',
                  where: {
                    productType: { equals: data?.productTypelist },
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

        // Product Ampere Filter
        // Checkbox To Enable Or Disable Home Electrical Products Ampere Filter
        {
          type: 'checkbox',
          name: 'enableAmpere',
          label: 'Enable Or Disalbe Home Electrical Products Ampere Filter?',
        },
        // Enter Name For Home Electrical Products Ampere Filter
        {
          type: 'text',
          name: 'ampereFilterName',
          label: 'Enter Home Electrical Products Ampere Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableAmpere && siblingData?.productTypelist
            },
          },
        },
        // Enter Home Electrical Product Ampere Range You Wish To Display
        {
          type: 'group',
          name: 'ampereLists',
          label: 'Select Home Electrical Product Ampere Range You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableAmpere
            },
          },
          fields: [
            {
              type: 'number',
              name: 'minAmpere',
              label: 'Enter Minimum Ampere Range For Filter',
            },
            {
              type: 'number',
              name: 'maxAmpere',
              label: 'Enter Maximum Ampere Range For Filter',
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
          Field: 'src/collections/Buttons/Publish/HomeElectricals/SwitchGearPagePublishButton.tsx',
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
