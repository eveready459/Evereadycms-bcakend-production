import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'

import ExcelJS from 'exceljs'
import {
  fixExcelValue,
  generateSlug,
  mapSize,
  mapTag,
  normalize,
  toCamelCase,
  toNum,
  uploadImageFromUrl,
} from '@/script/script'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const LightingProducts: CollectionConfig = {
  slug: 'lighting-products',
  admin: {
    useAsTitle: 'title',
    group: 'Products-Master',
    components: {
      beforeListTable: ['src/collections/Buttons/BulkUpload/LightingBulkUploadButton.tsx'],
    },
  },
  access: {
    create: Createpermission({ collection: 'lighting-products' }),
    read: Readpermission({ collection: 'lighting-products' }),
    update: Updatepermission({ collection: 'lighting-products' }),
    delete: Deletepermission({ collection: 'lighting-products' }),
  },
  endpoints: [
    {
      path: '/filter',
      method: 'get',
      handler: async (req) => {
        try {
          const payload = await getPayload({ config })
          const {
            minWatt,
            maxWatt,
            category,
            subCategory,
            shape,
            size,
            fit,
            chargingTime,
            base,
            search,
            page = 1,
            limit = 9,
          } = req.query

          // Build Payload where query
          const where: Record<string, any> = {
            status: { equals: 'ACTIVE' }, // always filter by active
          }

          // Match category
          if (category) {
            where.productCategory = {
              in: (category as string).split(','),
            }
          }

          // Match SubCategory
          if (subCategory) {
            where.productSubCategory = {
              in: (subCategory as string).split(','),
            }
          }

          // Match Size
          if (size) {
            where.productSize = {
              in: (size as string).split(','),
            }
          }

          // Match Shape
          if (shape) {
            where.productShapes = {
              in: (shape as string).split(','),
            }
          }

          // Match Fit
          if (fit) {
            where.productFit = {
              in: (fit as string).split(','),
            }
          }

          // Match Charging Time
          if (chargingTime) {
            where.productChargingTime = {
              in: (chargingTime as string).split(','),
            }
          }

          // Match Base
          if (base) {
            where.productBase = {
              in: (base as string).split(','),
            }
          }

          // Match Watt
          if (minWatt || maxWatt) {
            where['details.watt'] = {}

            if (minWatt) {
              where['details.watt'].greater_than_equal = Number(minWatt)
            }

            if (maxWatt) {
              where['details.watt'].less_than_equal = Number(maxWatt)
            }
          }

          // Match search (title + description)
          if (search) {
            where.or = [{ title: { like: search } }, { description: { like: search } }]
          }

          const products = await payload.find({
            collection: 'lighting-products',
            where,
            page: Number(page),
            limit: Number(limit),
            depth: 2, // also fetch related category/type/etc.
            sort: 'orderno',
          })

          return Response.json({
            data: products,
            status: true,
          })
        } catch (err) {
          return Response.json({
            message: 'Failed To Find Products',
            status: false,
          })
        }
      },
    },
    {
      path: '/details',
      method: 'get',
      handler: async (req) => {
        try {
          const payload = await getPayload({ config })
          const { slug } = req.query

          // Build Payload where query
          const where: Record<string, any> = {
            status: { equals: 'ACTIVE' }, // always filter by active
          }

          // Match Product Size
          if (slug) {
            where.slug = {
              equals: slug as string,
            }
          }

          // Get product Details

          const products = await payload.find({
            collection: 'lighting-products',
            where,
            depth: 2, // also fetch related category/type/etc.
            limit: 1,
          })
          return Response.json({
            data: {
              productDetails: products?.docs[0],
            },
            status: true,
          })
        } catch (err) {
          return Response.json({
            message: 'Failed To Find Products',
            status: false,
          })
        }
      },
    },
    {
      path: '/bulk-upload',
      method: 'post',
      handler: async (req) => {
        try {
          const payload = await getPayload({ config })

          // 📄 Get Excel file
          const formData = await req.formData?.()
          if (!formData) {
            return Response.json(
              { status: false, message: 'Unable to read uploaded file' },
              { status: 400 },
            )
          }

          const file = formData.get('file') as File
          if (!file) {
            return Response.json(
              { status: false, message: 'Excel file is required' },
              { status: 400 },
            )
          }

          // 📊 Load workbook
          const workbook = new ExcelJS.Workbook()
          const arrayBuffer = await file.arrayBuffer()
          await workbook.xlsx.load(arrayBuffer as any)

          const sheet = workbook.worksheets[0]
          if (!sheet) throw new Error('No worksheet found')

          // 🧾 Headers
          const headerRow = sheet.getRow(1)
          const headers = headerRow.values as string[]
          const keys = headers.map((h) => (h ? toCamelCase(String(h)) : ''))

          // 🔒 Fixed Product Type
          const productTypeRes = await payload.find({
            collection: 'productTypes',
            where: {
              title: { equals: 'Lighting' },
              status: { equals: 'ACTIVE' },
            },
            limit: 1,
          })
          if (!productTypeRes.totalDocs) {
            throw new Error('ProductType "Ligthing Product" not found')
          }

          const productTypeId = productTypeRes.docs[0].id

          // 🔁 Safe relation resolver
          const getId = async (props: any) => {
            const { title, collection, productType, productCategory } = props
            const value = normalize(title)
            if (!value) return null

            // Build Payload where query
            const where: Record<string, any> = {
              title: { equals: value },
              status: { equals: 'ACTIVE' }, // always filter by active
            }

            if (productType) {
              where.productType = {
                equals: productType as string,
              }
            }

            if (productCategory) {
              where.productCategory = {
                equals: productCategory as string,
              }
            }

            const res = await payload.find({
              collection: collection as any,
              where,
              limit: 1,
            })

            if (!res.totalDocs) {
              throw new Error(`${collection} not found: ${value}`)
            }
            return res.docs[0].id
          }

          let success = 0
          const failed: any[] = []

          // 🔁 Loop rows
          for (let i = 2; i <= sheet.rowCount; i++) {
            const row = sheet.getRow(i)
            if (!row.hasValues) continue

            const data: any = {}
            keys.forEach((k, idx) => {
              if (k) data[k] = row.getCell(idx).value
            })
            try {
              // 🧠 Validate required Excel fields FIRST
              if (!data.title) throw new Error('Product Title is missing')
              if (!data.productcategory) throw new Error('Product Category is missing')
              if (!data.productsubcategory) throw new Error('Product Sub Category is missing')
              if (!data.productvariants) throw new Error('Product Variants is missing')

              // 🔗 Relations (safe now)
              const productCategoryId = await getId({
                collection: 'productCategory',
                title: data.productcategory,
                productType: productTypeId,
              })

              const productSubCategoryId = await getId({
                collection: 'productSubCategory',
                title: data.productsubcategory,
                productCategory: productCategoryId,
                productType: productTypeId,
              })

              // 🖼️ Image upload
              let mediaId = null
              if (data.imageurl) {
                mediaId = await uploadImageFromUrl(payload, data.imageurl, data.title)
              }
              
              const productValue: any = {
                productType: productTypeId,
                productCategory: productCategoryId,
                productSubCategory: productSubCategoryId,
                productVariants: data.productvariants,

                title: normalize(data?.title),
                pdpTitleOne: normalize(data?.pdptitleone),
                description: normalize(data?.description),

                size: mapSize(data?.size) ?? 'normal',
                tag: mapTag(data?.tag) ?? '',

                orderno: toNum(data?.orderno) || 0,
                status: normalize(data?.status) || 'ACTIVE',
                mediafile: mediaId,

                details: {
                  showWatt: fixExcelValue(data?.showwatt) || false,
                  watt: fixExcelValue(data?.watt) || false,

                  showPrice: fixExcelValue(data?.showprice) || false,
                  price: toNum(data.price),
                },
              }

              // 💾 Create product
              await payload.create({
                collection: 'lighting-products',
                data: productValue,
              })

              success++
            } catch (err: any) {
              failed.push({
                row: i,
                error: err.message,
                raw: data,
              })
            }
          }

          return Response.json({
            status: true,
            message: 'Bulk upload completed',
            success,
            failedCount: failed.length,
            failedRows: failed,
          })
        } catch (err: any) {
          return Response.json({ status: false, message: err.message }, { status: 500 })
        }
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation }) => {
        // Only auto-generate on create or if Pdp Title changes
        if (operation === 'create' || (data?.pdpTitleOne && !data?.slug)) {
          const baseSlug = generateSlug(data.pdpTitleOne)
          let uniqueSlug = baseSlug

          const payload = await getPayload({ config })

          // Check if slug already exists
          let counter = 1
          while (true) {
            const existing = await payload.find({
              collection: 'lighting-products',
              where: { slug: { equals: uniqueSlug } },
              limit: 1,
            })

            if (existing.totalDocs === 0) break // unique found
            uniqueSlug = `${baseSlug}-${counter++}`
          }
          data.slug = uniqueSlug
        }
        return data
      },
    ],
  },
  fields: [
    // Product Type
    {
      type: 'relationship',
      relationTo: 'productTypes',
      label: 'Select Product Type',
      name: 'productType',
      required: true,
      admin: {
        condition: () => {
          return false
        },
      },
      defaultValue: async () => {
        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productTypes',
          where: {
            title: { equals: 'Lighting' },
            status: { equals: 'ACTIVE' },
          },
          limit: 1,
        })

        if (result.totalDocs > 0) {
          return result.docs[0].id
        }

        return null
      },
    },

    // Product Category
    {
      type: 'relationship',
      relationTo: 'productCategory',
      label: 'Select Product Category',
      name: 'productCategory',
      admin: {
        placeholder: 'Select Product Category.',
        condition: (_, siblingData) => {
          return !!siblingData?.productType
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as { productType?: string } | undefined
        if (!siblingData?.productType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productCategory',
          where: {
            productType: { equals: siblingData?.productType },
            status: { equals: 'ACTIVE' },
          },
          depth: 0,
          limit: 0,
        })
        if (result.totalDocs == 0) return false

        const submenuIDs = result.docs.map((doc) => doc.id)
        return {
          id: { in: submenuIDs },
        }
      },
    },

    // Product Sub Category
    {
      type: 'relationship',
      relationTo: 'productSubCategory',
      label: 'Select Product Sub Category',
      name: 'productSubCategory',
      admin: {
        placeholder: 'Select Product Sub Category.',
        condition: (_, siblingData) => {
          return !!siblingData?.productCategory
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as { productCategory?: string } | undefined
        if (!siblingData?.productCategory) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productSubCategory',
          where: {
            productCategory: { equals: siblingData?.productCategory },
            status: { equals: 'ACTIVE' },
          },
          depth: 0,
          limit: 0,
        })
        const submenuIDs = result.docs.map((doc) => doc.id)
        return {
          id: { in: submenuIDs },
        }
      },
    },

    // Commercial Lighting Product Base
    {
      type: 'relationship',
      relationTo: 'lightingProductBase',
      label: 'Select Commercial Lighting Product Base',
      name: 'productBase',
      admin: {
        placeholder: 'Select Commercial Lighting Product Base.',
        condition: (_, siblingData) => {
          return !!siblingData?.productCategory && !!siblingData?.productSubCategory
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as
          | { productCategory?: string; productSubCategory?: string }
          | undefined
        if (!siblingData?.productCategory || !siblingData?.productSubCategory) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'lightingProductBase',
          where: {
            productCategory: { equals: siblingData?.productCategory },
            productSubCategory: { equals: siblingData?.productSubCategory },
            status: { equals: 'ACTIVE' },
          },
          depth: 0,
          limit: 0,
        })
        const submenuIDs = result.docs.map((doc) => doc.id)
        return {
          id: { in: submenuIDs },
        }
      },
    },

    // Commercial Lighting Product Fit
    {
      type: 'relationship',
      relationTo: 'lightingProductFit',
      label: 'Select Commercial Lighting Product Fit',
      name: 'productFit',
      admin: {
        placeholder: 'Select Commercial Lighting Product Fit',
        condition: (_, siblingData) => {
          return !!siblingData?.productCategory && !!siblingData?.productSubCategory
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as
          | { productCategory?: string; productSubCategory?: string }
          | undefined
        if (!siblingData?.productCategory || !siblingData?.productSubCategory) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'lightingProductFit',
          where: {
            productCategory: { equals: siblingData?.productCategory },
            productSubCategory: { equals: siblingData?.productSubCategory },
            status: { equals: 'ACTIVE' },
          },
          depth: 0,
          limit: 0,
        })
        const submenuIDs = result.docs.map((doc) => doc.id)
        return {
          id: { in: submenuIDs },
        }
      },
    },

    // Commercial Lighting Product Size/Length
    {
      type: 'relationship',
      relationTo: 'lightingProductSize',
      label: 'Select Commercial Lighting Product Size/Length',
      name: 'productSize',
      admin: {
        placeholder: 'Select Commercial Lighting Product Size/Length',
        condition: (_, siblingData) => {
          return !!siblingData?.productCategory && !!siblingData?.productSubCategory
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as
          | { productCategory?: string; productSubCategory?: string }
          | undefined
        if (!siblingData?.productCategory || !siblingData?.productSubCategory) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'lightingProductSize',
          where: {
            productCategory: { equals: siblingData?.productCategory },
            productSubCategory: { equals: siblingData?.productSubCategory },
            status: { equals: 'ACTIVE' },
          },
          depth: 0,
          limit: 0,
        })
        const submenuIDs = result.docs.map((doc) => doc.id)
        return {
          id: { in: submenuIDs },
        }
      },
    },

    // Commercial Lighting Product Charging Time
    {
      type: 'relationship',
      relationTo: 'lightingProductChargingTime',
      label: 'Select Commercial Lighting Product Charging Time',
      name: 'productChargingTime',
      admin: {
        placeholder: 'Select Commercial Lighting Product Charging Time',
        condition: (_, siblingData) => {
          return !!siblingData?.productCategory && !!siblingData?.productSubCategory
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as
          | { productCategory?: string; productSubCategory?: string }
          | undefined
        if (!siblingData?.productCategory || !siblingData?.productSubCategory) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'lightingProductChargingTime',
          where: {
            productCategory: { equals: siblingData?.productCategory },
            productSubCategory: { equals: siblingData?.productSubCategory },
            status: { equals: 'ACTIVE' },
          },
          depth: 0,
          limit: 0,
        })
        const submenuIDs = result.docs.map((doc) => doc.id)
        return {
          id: { in: submenuIDs },
        }
      },
    },

    // Commercial Lighting Product Shape
    {
      type: 'relationship',
      relationTo: 'lightingProductShape',
      label: 'Select Commercial Lighting Product Shape',
      name: 'productShapes',
      admin: {
        placeholder: 'Select Commercial Lighting Product Shape',
        condition: (_, siblingData) => {
          return !!siblingData?.productCategory && !!siblingData?.productSubCategory
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as
          | { productCategory?: string; productSubCategory?: string }
          | undefined
        if (!siblingData?.productCategory || !siblingData?.productSubCategory) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'lightingProductShape',
          where: {
            productCategory: { equals: siblingData?.productCategory },
            productSubCategory: { equals: siblingData?.productSubCategory },
            status: { equals: 'ACTIVE' },
          },
          depth: 0,
          limit: 0,
        })
        const submenuIDs = result.docs.map((doc) => doc.id)
        return {
          id: { in: submenuIDs },
        }
      },
    },

    // Product Variant
    {
      type: 'text',
      label: 'Enter Product Vaiant',
      name: 'productVariants',
      admin: {
        placeholder: 'Enter Product Variants.',
      },
    },
    // Product Cohort Sub-Sub Code
    {
      type: 'text',
      name: 'productCohortCode',
      label: 'Enter Product Cohort Sub-Sub Code',
    },

    // Product Color
    {
      name: 'productColor',
      label: 'Enter Product Color',
      type: 'array',
      fields: [
        {
          name: 'colorName',
          label: 'Enter Color Name',
          type: 'text',
        },
      ],
    },

    // Product Cutout (mm)
    {
      type: 'number',
      name: 'productCutout',
      label: 'Enter Product Cutout in (mm)',
    },

    // Product Outer Diameter in (mm)
    {
      type: 'text',
      name: 'productDiameter',
      label: 'Enter Product Outet Diameter in (mm)',
    },

    // Product Case Lot
    {
      type: 'number',
      name: 'productCaseLot',
      label: 'Enter Product Case Lot Inner',
    },

    // Product Name
    {
      label: 'Enter Title',
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: '',
    },

    //  PDP Page Title
    {
      type: 'text',
      name: 'pdpTitleOne',
      label: 'Enter Product Title For PDP Page',
    },

    // Product Description
    {
      label: 'Enter Description',
      name: 'description',
      type: 'text',
      required: true,
      defaultValue: '',
    },

    // Product Media
    {
      type: 'upload',
      relationTo: 'productsMedia',
      label: 'Upload Image/Video',
      name: 'mediafile',
      required: true,
    },

    // Upload Image For Banner Section In PDP Page
    {
      type: 'upload',
      relationTo: 'productsMedia',
      label: 'Upload Banner Image For Product',
      name: 'bannerImage',
    },

    // Product Media Gallery
    {
      type: 'array',
      name: 'gallery',
      label: 'Upload Multiple Product Images',
      fields: [
        {
          type: 'upload',
          name: 'image',
          label: 'Upload Product Images',
          relationTo: 'productsMedia',
        },
      ],
    },

    // Product Ecommerce Links
    {
      type: 'array',
      name: 'ecommerceLinks',
      label: 'Enter Different Ecommerce Links Of Product',
      fields: [
        {
          type: 'upload',
          name: 'Icon',
          label: 'Upload Ecommerce Platform Icon',
          relationTo: 'iconMedia',
        },
        {
          type: 'text',
          name: 'ecommerceLink',
          label: 'Enter Ecommerce Link',
          admin: {
            placeholder: 'Enter Ecommerce URL.',
          },
          validate: (value: string | string[] | null | undefined, { data }: { data?: any }) => {
            if (typeof value !== 'string') {
              return 'URL must be a string'
            }
            const isValid = /^https:\/\/.+/.test(value)
            if (!isValid) {
              return 'External URLs must start with https://'
            }
            return true
          },
        },
      ],
    },

    // Enter Details About The Product
    {
      type: 'array',
      name: 'aboutItem',
      label: 'Enter Details About Item',
      fields: [
        {
          type: 'textarea',
          name: 'about',
          label: 'Enter Details',
        },
      ],
    },

    // Product Key Features
    {
      type: 'array',
      name: 'specialFeaturesList',
      label: 'Enter Special Features List',
      fields: [
        {
          type: 'text',
          name: 'features',
          label: 'Enter Feature Details',
        },
      ],
    },

    // Product Key Usage
    {
      type: 'array',
      name: 'keyUsages',
      label: 'Enter Product Key Usages',
      fields: [
        {
          label: 'Enter Product Usages',
          name: 'usages',
          type: 'text',
        },
      ],
    },

    // Products Applications
    {
      type: 'array',
      name: 'applications',
      label: 'Enter Different Products Applications',
      fields: [
        {
          type: 'upload',
          relationTo: 'iconMedia',
          name: 'icon',
          label: 'Upload Icon',
        },
        {
          type: 'text',
          name: 'list',
          label: 'Enter Application Title',
        },
      ],
    },

    // Product Display Size
    {
      type: 'select',
      name: 'size',
      label: 'Select Product View Size',
      required: true,
      options: [
        {
          label: 'Normal',
          value: 'normal',
        },
        {
          label: 'large',
          value: 'large',
        },
      ],
    },

    // Product Tag
    {
      type: 'select',
      name: 'tag',
      label: 'Select Product Tag',
      required: true,
      options: [
        {
          label: 'NEW LAUNCH',
          value: 'NEW LAUNCH',
        },
        {
          label: 'BEST SELLER',
          value: 'BEST SELLER',
        },
        {
          label: 'NO TAG',
          value: '',
        },
      ],
    },

    // Product Order No
    {
      name: 'orderno',
      type: 'number',
      label: 'Enter Order No',
      required: true,
      admin: {
        placeholder: 'Enter Position Where You Want Your Product To Display',
      },
    },

    // Product Specs
    {
      type: 'array',
      name: 'specs',
      label: 'Enter Product Features & Specifications',
      fields: [
        {
          type: 'richText',
          name: 'label',
          required: true,
          editor: lexicalEditor({
            features: () => [BoldFeature(), FixedToolbarFeature()],
          }),
        },
        {
          type: 'upload',
          name: 'icon',
          required: true,
          relationTo: 'iconMedia',
          label: 'Upload Icon',
        },
      ],
    },

    // Professional Lighting Product Specifications
    {
      type: 'array',
      name: 'specifications',
      label: 'Enter Professional Lighting Product Specification',
      admin: {
        condition: (_, siblingData) => {
          return siblingData?.productCategory === '68a40bf08967f05874b4e2f6'
        },
      },
      fields: [
        {
          type: 'text',
          name: 'colOne',
          label: 'Enter Content For Column One',
          required: true,
        },
        {
          type: 'text',
          name: 'colTwo',
          label: 'Enter Content For Column Two',
          required: true,
        },
      ],
    },

    // Professional Product Ordering Details

    {
      type: 'array',
      label: 'Enter Product Order Details Content',
      name: 'orderContentDetails',
      admin: {
        condition: (_, siblingData) => {
          return siblingData?.productCategory === '68a40bf08967f05874b4e2f6'
        },
      },
      fields: [
        {
          type: 'text',
          name: 'headerContentValues',
          label: 'Enter Header Content Values',
        },
        {
          type: 'array',
          label: 'Enter Product Order Details Content',
          name: 'Content',
          fields: [
            {
              type: 'text',
              name: 'ContentValues',
              label: 'Enter Content Values',
            },
          ],
        },
      ],
    },

    // Product Watt
    {
      type: 'group',
      name: 'details',
      label: 'Product Details',
      fields: [
        {
          type: 'checkbox',
          name: 'showWatt',
          label: 'Show Watt Value',
          required: true,
        },
        {
          type: 'number',
          name: 'watt',
          label: 'Watt',
          admin: {
            condition: (_, siblingData) => {
              return !!siblingData?.showWatt
            },
          },
        },
        {
          type: 'checkbox',
          name: 'showPrice',
          label: 'Show Product Price',
          required: true,
        },
        {
          type: 'number',
          name: 'price',
          label: 'Price',
          admin: {
            condition: (_, siblingData) => {
              return !!siblingData?.showPrice
            },
          },
        },
      ],
    },

    // Product Slug
    {
      type: 'text',
      name: 'slug',
      label: 'Product Unique Slug ',
      unique: true,
      admin: {
        readOnly: true,
      },
    },

    // Product Status
    {
      label: 'Status',
      name: 'status',
      type: 'text',
      defaultValue: 'ACTIVE',
      admin: {
        hidden: true,
      },
    },

    // Product Status Toggle Button
    {
      type: 'ui',
      name: 'IsActiveUI',
      admin: {
        position: 'sidebar',
        components: {
          Field:
            'src/collections/Buttons/StatusToggle/Products/Lighting/LightingProductActiveButton.tsx',
        },
      },
    },
  ],
}
