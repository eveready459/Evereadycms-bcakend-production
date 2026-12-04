import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const DailyCarryPage: CollectionConfig = {
  slug: 'dailyCarryPage',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Mobile Accessories Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'dailyCarryPage' }),
    read: Readpermission({ collection: 'dailyCarryPage' }),
    update: Updatepermission({ collection: 'dailyCarryPage' }),
    delete: Deletepermission({ collection: 'dailyCarryPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'dailyCarryPage',
          depth: 3,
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
          collection: 'dailyCarryPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'dailyCarryPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'dailyCarryPage',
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
      label: 'Select Different Filters in Daily Carry Page',
      fields: [
        // Product Color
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
        {
          name: 'normalProductBg',
          relationTo: 'media',
          type: 'upload',
          label: 'Enter Normal Products Background Image',
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
        },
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
        // Select Product Category
        {
          type: 'relationship',
          relationTo: 'productCategory',
          name: 'productCategory',
          label: 'Select Product Category You Wish To Display',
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
        // Product SubCategory Filter
        // Checkbox To Enable Or Disable Mobile Accessories Products Sub Category Filter
        {
          type: 'checkbox',
          name: 'enableProductSubCategory',
          label: 'Enable Mobile Accessories Products Sub Category Filter?',
        },
        // Enter Name For Mobile Accessories Products Category Filter
        {
          type: 'text',
          name: 'productSubCategoryFilterName',
          label: 'Enter Mobile Accessories Products Sub Category Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductSubCategory && siblingData?.productTypelist
            },
          },
        },
        // Select Mobile Accessories Products Categories You Wish To Display
        {
          type: 'array',
          name: 'productSubCategoryList',
          label: 'Select Product Sub Category You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductSubCategory && siblingData?.productTypelist
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'productSubCategory',
              name: 'subCategoryList',
              label: 'Select Product Sub Category For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as
                  | { productTypelist?: string; productCategory?: string }
                  | undefined
                if (!data?.productTypelist || !data?.productCategory) return false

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
          ],
        },
        // Product Mah Filter
        // Checkbox To Enable Or Disable Mobile Accessories Products MahFilter
        {
          type: 'checkbox',
          name: 'enableMah',
          label: 'Enable Or Disalbe Mobile Accessories Products Mah Filter?',
        },
        // Enter Name For Mobile Accessories Products Mah Filter
        {
          type: 'text',
          name: 'mahFilterName',
          label: 'Enter Mobile  Accessories Product mah Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableMah && siblingData?.productTypelist
            },
          },
        },
        // Enter Mobile Accessories Product Watt Range You Wish To Display
        {
          type: 'group',
          name: 'mahLists',
          label: 'Select Mobile Accessories Product Mah Range You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableMah
            },
          },
          fields: [
            {
              type: 'number',
              name: 'minMah',
              label: 'Enter Minimum Mah Range For Filter',
            },
            {
              type: 'number',
              name: 'maxMah',
              label: 'Enter Maximum Mah Range For Filter',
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
          Field: 'src/collections/Buttons/Publish/Batteries/DailyCarryPagePublishButton.tsx',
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
