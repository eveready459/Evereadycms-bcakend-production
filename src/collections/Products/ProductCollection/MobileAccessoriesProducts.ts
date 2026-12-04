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

export const MobileAccessoriesProducts: CollectionConfig = {
  slug: 'mobile-accessories-products',
  admin: {
    useAsTitle: 'title',
    group: 'Products-Master',
    components: {
      beforeListTable: ['src/collections/Buttons/BulkUpload/MobileAccessoriesBulkUploadButton.tsx'],
    },
  },
  access: {
    create: Createpermission({ collection: 'mobile-accessories-products' }),
    read: Readpermission({ collection: 'mobile-accessories-products' }),
    update: Updatepermission({ collection: 'mobile-accessories-products' }),
    delete: Deletepermission({ collection: 'mobile-accessories-products' }),
  },
  endpoints: [
    {
      path: '/filter',
      method: 'get',
      handler: async (req) => {
        try {
          const payload = await getPayload({ config })
          const {
            minAmpere,
            maxAmpere,
            minWatt,
            maxWatt,
            minMah,
            maxMah,
            category,
            subCategory,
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
          // Match Ampere
          if (minAmpere || maxAmpere) {
            where['details.ampere'] = {}

            if (minAmpere) {
              where['details.ampere'].greater_than_equal = Number(minAmpere)
            }

            if (maxAmpere) {
              where['details.ampere'].less_than_equal = Number(maxAmpere)
            }
          }
          // Match Mah
          if (minMah || maxMah) {
            where['details.mah'] = {}

            if (minMah) {
              where['details.mah'].greater_than_equal = Number(minMah)
            }

            if (maxMah) {
              where['details.mah'].less_than_equal = Number(maxMah)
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
            collection: 'mobile-accessories-products',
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
            message: 'Failed To Find Mobile Accessories Products',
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
            collection: 'mobile-accessories-products',
            where,
            depth: 2, // also fetch related category/type/etc.
            limit: 1,
          })

          // Get product FAQ'S
          const faq = await payload.find({
            collection: 'mobileAccessoriesFaq',
            where: {
              title: { equals: products?.docs[0].id },
            },
            depth: 2,
            limit: 1,
          })
          return Response.json({
            data: {
              productDetails: products?.docs[0],
              faq: faq.docs[0]?.faqSection,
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
              title: { equals: 'Mobile Accessories' },
              status: { equals: 'ACTIVE' },
            },
            limit: 1,
          })

          if (!productTypeRes.totalDocs) {
            throw new Error('ProductType Mobile Accessories not found')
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
              if (!data.productbrand) throw new Error('ProductBrand is missing')
              if (!data.productcategory) throw new Error('Product Category Type is missing')
              if (!data.productsubcategory) throw new Error('Product Sub Category is missing')
              if (!data.productvariant) throw new Error('Product Variant is missing')

              // 🔗 Relations (safe now)
              const productBrandId = await getId({
                collection: 'productBrand',
                title: data.productbrand,
                productType: productTypeId,
              })

              const productCategoryId = await getId({
                title: data.productcategory,
                collection: 'productCategory',
                productType: productTypeId,
              })

              const productSubCategoryId = await getId({
                title: data.productsubcategory,
                collection: 'productSubCategory',
                productType: productTypeId,
                productCategory: productCategoryId,
              })

              // 🖼️ Image upload
              let mediaId = null
              if (data.imageurl) {
                mediaId = await uploadImageFromUrl(payload, data.imageurl, data.title)
              }
              
              const productValue: any = {
                productType: productTypeId,
                productBrand: productBrandId,
                productCategory: productCategoryId,
                productSubCategory: productSubCategoryId,
                productVariant: data?.productvariant,
                title: normalize(data?.title),
                pdpTitleOne: normalize(data?.pdptitleone),
                description: normalize(data?.description),
                size: mapSize(data?.size) || 'normal',
                tag: mapTag(data?.tag) || '',
                orderno: toNum(data?.orderno) || 0,
                mediafile: mediaId,
                details: {
                  showWatt: fixExcelValue(data?.showwatt) || false,
                  watt: toNum(data?.watt),
                  showMah: fixExcelValue(data?.showmah) || false,
                  mah: toNum(data?.mah),
                  showAmpere: fixExcelValue(data?.showampere) || false,
                  ampere: toNum(data?.ampere),
                },
              }

              // 💾 Create product
              await payload.create({
                collection: 'mobile-accessories-products',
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
            status: failed.length > 0 ? true : false,
            message: failed.length > 0 ? 'Failed To Bulk Upload Products' : 'Bulk upload completed',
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
        // Only auto-generate on create or if title changes
        if (operation === 'create' || (data?.pdpTitleOne && !data?.slug)) {
          const baseSlug = generateSlug(data.pdpTitleOne)
          let uniqueSlug = baseSlug

          const payload = await getPayload({ config })

          // Check if slug already exists
          let counter = 1
          while (true) {
            const existing = await payload.find({
              collection: 'mobile-accessories-products',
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
            title: { equals: 'Mobile Accessories' },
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
    // Battery Brand
    {
      type: 'relationship',
      relationTo: 'productBrand',
      label: 'Select Product Brand',
      name: 'productBrand',
      admin: {
        placeholder: 'Select Product Brand.',
        condition: (_, siblingData) => {
          return !!siblingData?.productType
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as { productType?: string } | undefined
        if (!siblingData?.productType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productBrand',
          where: {
            productType: { equals: siblingData?.productType },
            status: { equals: 'ACTIVE' },
          },
          limit: 0,
        })

        if (result.totalDocs === 0) return false // 👈 hide if empty

        const submenuIDs = result.docs.map((doc) => doc.id)
        return {
          id: { in: submenuIDs },
        }
      },
    },
    // Mobile Accessories Product Category
    {
      type: 'relationship',
      relationTo: 'productCategory',
      label: 'Select Mobile Accessories Product Category',
      name: 'productCategory',
      admin: {
        placeholder: 'Select Mobile Accessories Product Category',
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
          limit: 0,
        })

        if (result.totalDocs === 0) return false // 👈 hide if empty

        const submenuIDs = result.docs.map((doc) => doc.id)
        return {
          id: { in: submenuIDs },
        }
      },
    },
    // Mobile Accessories Product Sub Category
    {
      type: 'relationship',
      relationTo: 'productSubCategory',
      label: 'Select Mobile Accessories Product Sub Category',
      name: 'productSubCategory',
      admin: {
        placeholder: 'Select Mobile Accessories Product Sub Category',
        condition: (_, siblingData) => {
          return !!siblingData?.productType && !!siblingData?.productCategory
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as
          | { productType?: string; productCategory?: string }
          | undefined
        if (!siblingData?.productType || !siblingData?.productCategory) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productSubCategory',
          where: {
            productType: { equals: siblingData?.productType },
            productCategory: { equals: siblingData?.productCategory },
            status: { equals: 'ACTIVE' },
          },
          limit: 0,
        })

        if (result.totalDocs === 0) return false // 👈 hide if empty

        const submenuIDs = result.docs.map((doc) => doc.id)
        return {
          id: { in: submenuIDs },
        }
      },
    },

    // Product Variant
    {
      type: 'text',
      name: 'productVariant',
      label: 'Enter Product Vaiant',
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
    // Product Watt & Price & Shelf Life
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
          name: 'showMah',
          label: 'Show Product mAh',
          required: true,
        },
        {
          type: 'number',
          name: 'mah',
          label: 'Mah',
          admin: {
            condition: (_, siblingData) => {
              return !!siblingData?.showMah
            },
          },
        },
        {
          type: 'checkbox',
          name: 'showAmpere',
          label: 'Show Productt Ampere',
          required: true,
        },
        {
          type: 'number',
          name: 'ampere',
          label: 'Ampere',
          admin: {
            condition: (_, siblingData) => {
              return !!siblingData?.showAmpere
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
            'src/collections/Buttons/StatusToggle/Products/MobileAccessories/MobileAccessoriesProductActiveButton.tsx',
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
