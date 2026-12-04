import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const MobileAccessoriespage: CollectionConfig = {
  slug: 'mobileAccessoriesPage',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'mobileAccessoriesPage' }),
    read: Readpermission({ collection: 'mobileAccessoriesPage' }),
    update: Updatepermission({ collection: 'mobileAccessoriesPage' }),
    delete: Deletepermission({ collection: 'mobileAccessoriesPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'mobileAccessoriesPage',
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
          collection: 'mobileAccessoriesPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'mobileAccessoriesPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'mobileAccessoriesPage',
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
              type: 'text',
              name: 'button',
              label: 'Button Text',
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
              name: 'link',
              label: 'Redirect Link',
              // required: true,
              validate: (
                value: string | string[] | null | undefined,
                { siblingData }: { siblingData?: any },
              ): string | true => {
                const isInternal = siblingData?.linkType
                const link = siblingData?.link

                if (isInternal) {
                  if (typeof link !== 'string' || !link.startsWith('/')) {
                    return 'Internal links must start with a forward slash (e.g., /about-us)'
                  }
                } else {
                  const isValid = typeof link === 'string' && /^https:\/\/.+/.test(link)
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
              filterOptions: () => ({
                mimeType: { contains: 'image/gif' },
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

    // Warrenty Form
    {
      type: 'group',
      name: 'warrentyFormSection',
      label: 'Warrenty Form Section',
      fields: [
        {
          type: 'text',
          name: 'formAnchorId',
          label: 'Form Anchor ID',
          admin: {
            description:
              'Provide a unique ID for this form to enable smooth scrolling or direct linking.',
          },
        },
        {
          type: 'text',
          name: 'formCategory',
          label: 'Enter Warrenty Form Product Category',
        },
        {
          type: 'text',
          name: 'heading',
          label: 'Form Heading',
        },
        // {
        //   type: 'richText',
        //   name: 'description',
        //   label: 'Form Description',
        //   editor: lexicalEditor({
        //     features: () => [BoldFeature(), FixedToolbarFeature()],
        //   }),
        // },
        // {
        //   type: 'richText',
        //   name: 'note',
        //   label: 'Form Note',
        //   editor: lexicalEditor({
        //     features: () => [
        //       BoldFeature(),
        //       ItalicFeature(),
        //       LinkFeature(),
        //       ParagraphFeature(),
        //       FixedToolbarFeature(),
        //     ],
        //   }),
        // },
        {
          type: 'relationship',
          relationTo: 'mobile-accessories-products',
          name: 'products',
          label: 'Different Product Names to Display in Form',
          hasMany: true,
        },
        {
          type: 'array',
          label: 'Terms & Conditions',
          name: 'terms_conditions',
          fields: [
            {
              type: 'group',
              name: 'condition_group',
              label: 'Condition Group',
              fields: [
                {
                  type: 'text',
                  name: 'condition_heading',
                  label: 'Enter Condition Heading',
                },
                {
                  type: 'array',
                  name: 'condition_points',
                  label: 'Condition Points',
                  fields: [
                    {
                      type: 'text',
                      name: 'point',
                      label: 'Condition Point',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // Filter Section
    {
      type: 'group',
      name: 'filters',
      label: 'Select Different Filters in Lighting Page',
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
        // Normal Product BG Image
        {
          name: 'normalProductBg',
          relationTo: 'media',
          type: 'upload',
          label: 'Enter Normal Products Background Image',
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
        },
        // Large Product BG Image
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
        // Checkbox To Enable Or Disable Mobile Accessories Products Category Filter
        {
          type: 'checkbox',
          name: 'enableProductCategory',
          label: 'Enable Mobile Accessories Products Category Filter?',
        },
        // Enter Name For Mobile Accessories Products Category Filter
        {
          type: 'text',
          name: 'productCategoryFilterName',
          label: 'Enter Mobile Accessories Products Sub Category Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableProductCategory && siblingData?.productTypelist
            },
          },
        },
        // Select Mobile Accessories Products Categories You Wish To Display
        {
          type: 'array',
          name: 'productCategoryList',
          label: 'Select Product Category You Wish To Display',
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
              label: 'Select Product Category For Display.',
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
                const data = options?.data?.filters as { productTypelist?: string } | undefined
                if (!data?.productTypelist) return false

                const localPayload = await getPayload({ config })

                const result = await localPayload.find({
                  collection: 'productSubCategory',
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
        // Product Watt Filter
        // Checkbox To Enable Or Disable Mobile Accessories Products WattFilter
        {
          type: 'checkbox',
          name: 'enableWatt',
          label: 'Enable Or Disalbe Mobile Accessories Products Watt Filter?',
        },
        // Enter Name For Mobile Accessories Products Watt Filter
        {
          type: 'text',
          name: 'wattFilterName',
          label: 'Enter Mobile  Accessories Product Watt Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableWatt && siblingData?.productTypelist
            },
          },
        },
        // Enter Mobile Accessories Product Watt Range You Wish To Display
        {
          type: 'group',
          name: 'wattLists',
          label: 'Select Mobile Accessories Product Watt Range You Wish To Display',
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
        // Product Ampere Filter
        // Checkbox To Enable Or Disable Mobile Accessories Products AmpereFilter
        {
          type: 'checkbox',
          name: 'enableAmpere',
          label: 'Enable Or Disalbe Mobile Accessories Products Ampere Filter?',
        },
        // Enter Name For Mobile Accessories Products Ampere Filter
        {
          type: 'text',
          name: 'ampereFilterName',
          label: 'Enter Mobile  Accessories Product Ampere Filter Name',
          admin: {
            condition: (_, siblingData) => {
              return siblingData?.enableAmpere && siblingData?.productTypelist
            },
          },
        },
        // Enter Mobile Accessories Product Ampere Range You Wish To Display
        {
          type: 'group',
          name: 'ampereLists',
          label: 'Select Mobile Accessories Product Ampere Range You Wish To Display',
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
          Field: 'src/collections/Buttons/Publish/MobileAccessoriesPagePublishButto.tsx',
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
