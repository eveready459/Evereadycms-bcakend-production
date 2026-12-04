import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const HomeElectricalspage: CollectionConfig = {
  slug: 'homeElectriacalsPage',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'homeElectriacalsPage' }),
    read: Readpermission({ collection: 'homeElectriacalsPage' }),
    update: Updatepermission({ collection: 'homeElectriacalsPage' }),
    delete: Deletepermission({ collection: 'homeElectriacalsPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'homeElectriacalsPage',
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
          collection: 'homeElectriacalsPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'homeElectriacalsPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'homeElectriacalsPage',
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
      type: 'array',
      label: 'Hero Section',
      name: 'hero',
      fields: [
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'bg',
          label: 'Background Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'mobileBg',
          label: 'Mobile Background Image',
          // required: true,
        },
      ],
    },

    // Category Types Section
    {
      type: 'group',
      name: 'categoryType',
      label: 'Category Types Section',
      fields: [
        {
          type: 'text',
          name: 'categoryHeading',
          label: 'Category Heading',
          // required: true,
        },
        {
          type: 'array',
          name: 'productsType',
          label: 'Battery Type Items',
          // required: true,
          fields: [
            {
              type: 'upload',
              name: 'logoImage',
              relationTo: 'media',
              label: 'Logo Image',
            },
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'bgImage',
              label: 'Background Image',
              // required: true,
            },
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'mobileBgImage',
              label: 'Mobile Background Image',
              // required: true,
            },
            {
              type: 'upload',
              relationTo: 'productsMedia',
              name: 'categoryImage',
              label: 'Category Product Image',
              // required: true,
            },
            {
              name: 'categoryTypeName',
              label: 'Category Type Name',
              type: 'richText',
              editor: lexicalEditor({
                features: () => [BoldFeature(), FixedToolbarFeature()],
              }),
              // required: true,
            },
            {
              type: 'text',
              name: 'typeDescription',
              label: 'Category Type Description',
              // required: true,
            },
            {
              type: 'checkbox',
              name: 'linkType',
              label: 'Is This an Internal Link?',
              defaultValue: true,
              // required: true,
            },
            {
              type: 'text',
              name: 'button',
              label: 'Button Text',
              // required: true,
            },
            {
              type: 'text',
              name: 'link',
              label: 'Redirect Link',
              // required: true,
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

    // Brand Section
    {
      type: 'group',
      name: 'brand',
      label: 'Brand Story Section',
      fields: [
        {
          type: 'text',
          name: 'brandHeading1',
          label: 'Top Heading',
          // required: true,
        },
        {
          type: 'text',
          name: 'brandHeading2',
          label: 'Bottom Heading',
        },
        {
          type: 'text',
          name: 'brandDescription',
          label: 'Brand Description',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'brandBgCover',
          label: 'Brand Section Background Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'brandMobileBgCover',
          label: 'Brand Section Mobile Background Image',
        },
      ],
    },

    // Reasons Section
    {
      type: 'group',
      name: 'reason',
      label: 'Why Choose Eveready',
      fields: [
        {
          name: 'heading1',
          label: 'Top Heading',
          type: 'text',
          // required: true,
        },
        {
          name: 'heading2',
          label: 'Bottom Heading',
          type: 'text',
        },
        {
          type: 'array',
          name: 'reasonComponents',
          label: 'Reasons List',
          fields: [
            {
              type: 'text',
              name: 'reasonHeading',
              label: 'Reason Title',
              // required: true,
            },
            {
              type: 'text',
              name: 'reasonDescription',
              label: 'Reason Description',
              // required: true,
            },
            {
              type: 'upload',
              relationTo: 'iconMedia',
              name: 'image',
              label: 'Associated Image',
              // required: true,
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

    // // Filter Section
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
        // Checkbox To Enable Or Disable Home Electrical Products Category Filter
        {
          type: 'checkbox',
          name: 'enableProductCategory',
          label: 'Enable Home Electrical Products Category Filter?',
        },
        // Enter Name For Home Electrical Products Category Filter
        {
          type: 'text',
          name: 'productCategoryFilterName',
          label: 'Enter Home Electrical Products Sub Category Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductCategory && siblingData?.productTypelist
            },
          },
        },
        // Select Home Electrical Products Categories You Wish To Display
        {
          type: 'array',
          name: 'productCategoryList',
          label: 'Select Home Electrical Product Category You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductCategory && siblingData?.productTypelist
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'productCategory',
              name: 'categoryList',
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
          ],
        },
        // Product Variant Filter
        // Checkbox To Enable Or Disable Home Electrical Products Sub Category Filter
        {
          type: 'checkbox',
          name: 'enableProductVariant',
          label: 'Enable Home Electrical Products Variant Filter?',
        },
        // Enter Name For Home Electrical Products Category Filter
        {
          type: 'text',
          name: 'productVariantFilterName',
          label: 'Enter Home Electrical Products Variant Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductVariant && siblingData?.productTypelist
            },
          },
        },
        // Select Home Electrical Products Categories You Wish To Display
        {
          type: 'array',
          name: 'productVariantList',
          label: 'Select Product Variants You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductVariant && siblingData?.productTypelist
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'homeElectricalsVariants',
              name: 'variantList',
              label: 'Select Home Electrical Product Variants For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as { productTypelist?: string } | undefined
                if (!data?.productTypelist) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'homeElectricalsVariants',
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
                const data = options?.data?.filters as { productTypelist?: string } | undefined
                if (!data?.productTypelist) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'homeElectricalsSwitchType',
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
          Field: 'src/collections/Buttons/Publish/HomeElectricalsPagePublishButton.tsx',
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
