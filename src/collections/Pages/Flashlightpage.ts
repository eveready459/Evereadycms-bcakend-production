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

export const Flashlightpage: CollectionConfig = {
  slug: 'flashlightPage',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'flashlightPage' }),
    read: Readpermission({ collection: 'flashlightPage' }),
    update: Updatepermission({ collection: 'flashlightPage' }),
    delete: Deletepermission({ collection: 'flashlightPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'flashlightPage',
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
          collection: 'flashlightPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'flashlightPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'flashlightPage',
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
        {
          type: 'text',
          label: 'Enter Redirection Url',
          name: 'url',
          validate: (
            value: string | string[] | null | undefined,
            { siblingData }: { siblingData?: any },
          ): string | true => {
            const link = siblingData?.url || '#'

            if (typeof link !== 'string' || (!link.startsWith('/') && !link.startsWith('#'))) {
              return 'Internal links must start with a forward slash (e.g., /about-us)'
            }

            return true
          },
        },
      ],
    },

    // Category Types Section
    {
      type: 'group',
      name: 'categoryType',
      label: 'Category Types Section',
      fields: [
        // H1 Heading
        {
          type: 'text',
          name: 'categoryHeadingOne',
          label: 'Category Heading For H1',
        },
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
      label: 'Select Different Filters in Flashlight Page',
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
          name: 'productTypelist',
          label: 'Select Product Type Whose filter You Wish To Display',
          required: true,
        },

        // 1. By Brand

        // Checkbox To Enable Or Disable Product Filter By Brand
        {
          type: 'checkbox',
          name: 'enableBrand',
          label: 'Enable Product Brand Filter?',
        },

        // Enter Product Brand Filter Name
        {
          type: 'text',
          name: 'brandFilterName',
          label: 'Enter Product Brand Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.productTypelist && siblingData?.enableBrand
            },
          },
        },

        // Select Product Brand Options You Wish To Display
        {
          type: 'array',
          name: 'productBrandLists',
          label: 'Select Product Brand List You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.productTypelist && siblingData?.enableBrand
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'productBrand',
              name: 'brandList',
              label: 'Select Product Brand Options For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as { productTypelist?: string } | undefined
                if (!data?.productTypelist) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'productBrand',
                  where: {
                    productType: { equals: data?.productTypelist },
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

        // 2. By Charging Type

        // Checkbox To Enable Or Disable Product Filter By Charking Type
        {
          type: 'checkbox',
          name: 'enableChargingType',
          label: 'Enable Product Charging Type Filter?',
        },

        // Enter Flashlight Product Charging Type Filter Name
        {
          type: 'text',
          name: 'chargingTypeFilterName',
          label: 'Enter Product Charging Type Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypelist &&
                siblingData?.enableChargingType &&
                siblingData?.productBrandLists
              )
            },
          },
        },

        // Select Flashlight Product Charging Type Options You Wish To Display
        {
          type: 'array',
          name: 'productChargingTypeLists',
          label: 'Select Product Charging Type List Options You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypelist &&
                siblingData?.enableChargingType &&
                siblingData?.productBrandLists
              )
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'productChargingType',
              name: 'chargingTypeList',
              label: 'Select Product Charging Type Options For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as
                  | { productTypelist?: string; productBrandLists?: { brandList: string }[] }
                  | undefined

                if (!data?.productTypelist) return false
                if (!data?.productBrandLists?.length) return false

                // Extract all brand IDs
                const brandIds = data.productBrandLists.map((b) => b?.brandList).filter(Boolean)

                if (brandIds.length === 0) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'productChargingType',
                  where: {
                    productType: { equals: data?.productTypelist },
                    productsBrand: { in: brandIds },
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

        // 3. By Flashlight Product Sub Segment Filter

        // Checkbox To Enable Or Disable Flashlight Product Sub Segment Filters
        {
          type: 'checkbox',
          name: 'enableSubSegment',
          label: 'Enable Flashlights Products Sub Segment Type Filter?',
        },
        // Enter Name For Flashlight Product Sub Segment Filter

        {
          type: 'text',
          name: 'subSegmentFilterName',
          label: 'Enter Flashlight Products Sub Segment Type Filter Name ',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypelist &&
                siblingData?.enableSubSegment &&
                siblingData?.productBrandLists &&
                siblingData?.productChargingTypeLists
              )
            },
          },
        },
        // Select Flashlight Product Sub Segment Options You Wish To Display

        {
          type: 'array',
          name: 'productSubSegmentLists',
          label: 'Select Flashlight Product Sub Segment Options From List You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypelist &&
                siblingData?.enableSubSegment &&
                siblingData?.productBrandLists &&
                siblingData?.productChargingTypeLists
              )
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'flashlightSubSegment',
              name: 'subSegmentList',
              label: 'Select Flashlight Product Sub Segment List Options For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as
                  | {
                      productTypelist?: string
                      productBrandLists?: { brandList: string }[]
                      productChargingTypeLists: { chargingTypeList: string }[]
                    }
                  | undefined

                if (!data?.productTypelist) return false
                if (!data?.productBrandLists?.length) return false
                if (!data?.productChargingTypeLists?.length) return false

                // Extract all brand IDs
                const brandIds = data.productBrandLists.map((b) => b?.brandList).filter(Boolean)
                const chargeIds = data.productChargingTypeLists
                  .map((b) => b?.chargingTypeList)
                  .filter(Boolean)

                if (brandIds.length === 0) return false
                if (chargeIds.length === 0) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'flashlightSubSegment',
                  where: {
                    productType: { equals: data?.productTypelist },
                    productsBrand: { in: brandIds },
                    productChargingType: { in: chargeIds },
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

        // 4. By Materials

        {
          type: 'checkbox',
          name: 'enableMaterial',
          label: 'Enable Flashlights Products Category Filter?',
        },
        // Enter Name For Flashlight Product Material Filter

        {
          type: 'text',
          name: 'materialFilterName',
          label: 'Enter Flashlight Products Material Filter Name ',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypelist &&
                siblingData?.enableMaterial &&
                siblingData?.productBrandLists &&
                siblingData?.productChargingTypeLists
              )
            },
          },
        },
        // Select Flashlight Product Material Options You Wish To Display

        {
          type: 'array',
          name: 'productMaterialists',
          label: 'Select Flashlight Product Material List Options List You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypelist &&
                siblingData?.enableMaterial &&
                siblingData?.productBrandLists &&
                siblingData?.productChargingTypeLists
              )
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'productMaterial',
              name: 'materialList',
              label: 'Select Flashlight Product Material List Options For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as
                  | {
                      productTypelist?: string
                      productBrandLists?: { brandList: string }[]
                      productChargingTypeLists: { chargingTypeList: string }[]
                    }
                  | undefined

                if (!data?.productTypelist) return false
                if (!data?.productBrandLists?.length) return false
                if (!data?.productChargingTypeLists?.length) return false

                // Extract all brand IDs
                const brandIds = data.productBrandLists.map((b) => b?.brandList).filter(Boolean)
                const chargeIds = data.productChargingTypeLists
                  .map((b) => b?.chargingTypeList)
                  .filter(Boolean)

                if (brandIds.length === 0) return false
                if (chargeIds.length === 0) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'productMaterial',
                  where: {
                    productType: { equals: data?.productTypelist },
                    productsBrand: { in: brandIds },
                    productChargingType: { in: chargeIds },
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

        // 5. By Product Size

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
                siblingData?.productTypelist &&
                siblingData?.enableSize &&
                siblingData?.productBrandLists &&
                siblingData?.productChargingTypeLists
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
                siblingData?.productTypelist &&
                siblingData?.enableSize &&
                siblingData?.productChargingTypeLists &&
                siblingData?.productBrandLists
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
                      productTypelist?: string
                      productBrandLists?: { brandList: string }[]
                      productChargingTypeLists: { chargingTypeList: string }[]
                    }
                  | undefined

                if (!data?.productTypelist) return false
                if (!data?.productBrandLists?.length) return false
                if (!data?.productChargingTypeLists?.length) return false

                // Extract all brand IDs
                const brandIds = data.productBrandLists.map((b) => b?.brandList).filter(Boolean)
                const chargeIds = data.productChargingTypeLists
                  .map((b) => b?.chargingTypeList)
                  .filter(Boolean)

                if (brandIds.length === 0) return false
                if (chargeIds.length === 0) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'productSize',
                  where: {
                    productType: { equals: data?.productTypelist },
                    productsBrand: { in: brandIds },
                    productChargingType: { in: chargeIds },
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

        // 6. By Rechargeable Lantern Sub Page Filter

        {
          type: 'checkbox',
          name: 'enableRechargeableLantern',
          label: 'Enable Flashlight Prduct Rechargeable lantern Filter?',
        },
        // Enter Flashlight Product Rechargeable Lantern Filter Name

        {
          type: 'text',
          name: 'rechargeableLanternName',
          label: 'Enter Flashlight Product Rechargeable Lanter Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypelist &&
                siblingData?.enableRechargeableLantern &&
                siblingData?.productBrandLists &&
                siblingData?.productChargingTypeLists
              )
            },
          },
        },

        // Select Flashlight Rechargeable Lanter Sub Page Filter Options You Wish To Display
        {
          type: 'array',
          name: 'productRechargeableLanternLists',
          label: 'Select Rechargeable Lantern Filters Options You Wish To Display',
          admin: {
            condition: (_, siblingData) => {
              return (
                siblingData?.productTypelist &&
                siblingData?.enableRechargeableLantern &&
                siblingData?.productBrandLists &&
                siblingData?.productChargingTypeLists
              )
            },
          },
          fields: [
            {
              type: 'relationship',
              relationTo: 'flashlightLanternSubFilter',
              name: 'rechargeableLanternList',
              label: 'Select Flashlight lantern Option Sub Filter Options For Display.',
              filterOptions: async (options) => {
                const data = options?.data?.filters as
                  | {
                      productTypelist?: string
                      productBrandLists?: { brandList: string }[]
                      productChargingTypeLists: { chargingTypeList: string }[]
                    }
                  | undefined

                if (!data?.productTypelist) return false
                if (!data?.productBrandLists?.length) return false
                if (!data?.productChargingTypeLists?.length) return false

                // Extract all brand IDs
                const brandIds = data.productBrandLists.map((b) => b?.brandList).filter(Boolean)
                const chargeIds = data.productChargingTypeLists
                  .map((b) => b?.chargingTypeList)
                  .filter(Boolean)

                if (brandIds.length === 0) return false
                if (chargeIds.length === 0) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'flashlightLanternSubFilter',
                  where: {
                    productType: { equals: data?.productTypelist },
                    productsBrand: { in: brandIds },
                    productChargingType: { in: chargeIds },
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

        // 6. By Power Source Filter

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
                siblingData?.productTypelist &&
                siblingData?.productChargingTypeLists &&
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
                siblingData?.productTypelist &&
                siblingData?.enablePowerSource &&
                siblingData?.productChargingTypeLists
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
                      productTypelist?: string
                      productChargingTypeLists: { chargingTypeList: string }[]
                    }
                  | undefined

                if (!data?.productTypelist) return false
                if (!data?.productChargingTypeLists?.length) return false

                // Extract all brand IDs
                const chargeIds = data.productChargingTypeLists
                  .map((b) => b?.chargingTypeList)
                  .filter(Boolean)

                if (chargeIds.length === 0) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'productPowerSource',
                  where: {
                    productType: { equals: data?.productTypelist },
                    productChargingType: { in: chargeIds },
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
      name: 'publish',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/Publish/FlashlightPagePublishButton.tsx',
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
