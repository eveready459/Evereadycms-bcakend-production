import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const EmergencyRangeAppliances: CollectionConfig = {
  slug: 'emergencyRangeAppliances',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Appliance & Accessories Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'emergencyRangeAppliances' }),
    read: Readpermission({ collection: 'emergencyRangeAppliances' }),
    update: Updatepermission({ collection: 'emergencyRangeAppliances' }),
    delete: Deletepermission({ collection: 'emergencyRangeAppliances' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'emergencyRangeAppliances',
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
          collection: 'emergencyRangeAppliances',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'emergencyRangeAppliances',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'emergencyRangeAppliances',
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
      type: 'array',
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
          name: 'productTypelist',
          label: 'Select Product Type Whose filter You Wish To Display',
          required: true,
        },
        // Select Appliance & Accessories Category Whose Products You Wish To Display
        {
          type: 'relationship',
          relationTo: 'productCategory',
          name: 'productCategory',
          label:
            'Select Appliance & Accessories Product Category Whose Products You Wish To Display',
          required: true,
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

        // Select Appliance & Accessories Sub Category Whose Products You Wish To Display
        {
          type: 'relationship',
          relationTo: 'productSubCategory',
          name: 'productSubCategory',
          label:
            'Select Appliance & Accessories Product Sub Category Whose Products You Wish To Display',
          required: true,
          filterOptions: async (options) => {
            const data = options?.data?.filters as
              | { productTypelist?: string; productCategory?: string }
              | undefined
            if (!data?.productTypelist) return false
            if (!data?.productCategory) return false

            const localPayload = await getPayload({ config })

            const result = await localPayload.find({
              collection: 'productSubCategory',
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

        // Filter By Product Types
        // Checkbox To Enable Or Disable Appliances & Accessories Products Types Filter
        {
          type: 'checkbox',
          name: 'enableTypes',
          label: 'Enable Or Disalbe Appliances & Accessories Products Types Filter?',
        },
        // Enter Name For Appliances & Accessories Products Types  Filter
        {
          type: 'text',
          name: 'typesFilterName',
          label: 'Enter Appliances & Accessories Product Type Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableTypes && siblingData?.productTypelist
            },
          },
        },
        // Enter Appliances & Accessories Product Type Filter Options You Wish To Display
        {
          type: 'array',
          name: 'productTypesList',
          label: 'Select Product Types You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableTypes && siblingData?.productTypelist
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'appliancesProductTypes',
              name: 'typesList',
              label: 'Select Appliances & Accessories Product Types For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as
                  | {
                      productTypelist?: string
                      productCategory?: string
                      productSubCategory?: string
                    }
                  | undefined
                if (!data?.productTypelist || !data?.productCategory || !data?.productSubCategory)
                  return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'appliancesProductTypes',
                  where: {
                    productType: { equals: data?.productTypelist },
                    productCategory: { equals: data?.productCategory },
                    productSubCategory: { equals: data?.productSubCategory },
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
            'src/collections/Buttons/Publish/AppliancesAccessories/EmergencyRangePagePublishButton.tsx',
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
