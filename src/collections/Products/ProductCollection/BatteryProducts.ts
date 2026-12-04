import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import ExcelJS from 'exceljs'
import { generateSlug, mapSize, mapTag, toCamelCase, uploadImageFromUrl } from '@/script/script'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const BatteryProducts: CollectionConfig = {
  slug: 'battery-products',
  admin: {
    useAsTitle: 'title',
    group: 'Products-Master',
    components: {
      beforeListTable: ['src/collections/Buttons/BulkUpload/BatteryBulkUploadButton.tsx'],
    },
  },
  access: {
    create: Createpermission({ collection: 'battery-products' }),
    read: Readpermission({ collection: 'battery-products' }),
    update: Updatepermission({ collection: 'battery-products' }),
    delete: Deletepermission({ collection: 'battery-products' }),
  },
  endpoints: [
    {
      path: '/filter',
      method: 'get',
      handler: async (req) => {
        try {
          const payload = await getPayload({ config })
          const {
            minLife,
            maxLife,
            size,
            brand,
            batteryType,
            productSubCategory,
            search,
            page = 1,
            limit = 9,
          } = req.query

          // Build Payload where query
          const where: Record<string, any> = {
            status: { equals: 'ACTIVE' }, // always filter by active
          }

          // Match Product Size
          if (size) {
            where.productSize = {
              in: (size as string).split(','),
            }
          }

          // Match Product Brand
          if (brand) {
            where.productBrand = {
              in: (brand as string).split(','),
            }
          }

          // Match type - Sub-Category
          if (batteryType) {
            where.batteryType = {
              in: (batteryType as string).split(','),
            }
          }
          // Match Product Based on Sub Category
          if (productSubCategory) {
            where.productSubCategory = {
              in: (productSubCategory as string).split(','),
            }
          }

          // Match Shelf Life
          if (minLife || maxLife) {
            where['details.shelfLife'] = {}

            if (minLife) {
              where['details.shelfLife'].greater_than_equal = Number(minLife)
            }

            if (maxLife) {
              where['details.shelfLife'].less_than_equal = Number(maxLife)
            }
          }

          // Match search (title + description)
          if (search) {
            where.or = [{ title: { like: search } }, { description: { like: search } }]
          }

          const products = await payload.find({
            collection: 'battery-products',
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
            collection: 'battery-products',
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

          // 🧠 Helpers
          const normalize = (val: any) =>
            val === null || val === undefined ? '' : String(val).trim()

          const toBool = (val: any) => {
            const lower = String(val).toLowerCase()
            return ['true', 'false'].includes(lower) ? lower : val
          }

          const fixExcelValue = (cellValue: any) => {
            if (typeof cellValue === 'object' && cellValue?.formula) {
              const normalized = cellValue.formula.toLowerCase().replace('()', '').trim()

              return normalized === 'true' ? true : normalized === 'false' ? false : normalized
            }
            return cellValue
          }

          const toNum = (val: any) => (val ? val.toString() : undefined)
          // 🧾 Headers
          const headerRow = sheet.getRow(1)
          const headers = headerRow.values as string[]
          const keys = headers.map((h) => (h ? toCamelCase(String(h)) : ''))

          // 🔒 Fixed Product Type
          const productTypeRes = await payload.find({
            collection: 'productTypes',
            where: {
              title: { equals: 'Batteries' },
              status: { equals: 'ACTIVE' },
            },
            limit: 1,
          })

          if (!productTypeRes.totalDocs) {
            throw new Error('ProductType "Batteries" not found')
          }

          const productTypeId = productTypeRes.docs[0].id

          // 🔁 Safe relation resolver
          const getId = async (collection: string, title: any) => {
            const value = normalize(title)
            if (!value) return null

            const res = await payload.find({
              collection: collection as any,
              where: {
                title: { equals: value },
                status: { equals: 'ACTIVE' },
              },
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
              if (!data.batterytype) throw new Error('batteryType missing')
              if (!data.productsubcategory) throw new Error('productSubCategory missing')
              if (!data.productsize) throw new Error('productSize missing')

              // 🔗 Relations (safe now)
              const brandId = await getId('productBrand', data.productbrand)
              const batteryTypeId = await getId('batteryProductTypes', data.batterytype)
              const subCategoryId = await getId('productSubCategory', data.productsubcategory)
              const sizeId = await getId('productSize', data.productsize)
              // 🖼️ Image upload
              let mediaId = null
              if (data.imageurl) {
                mediaId = await uploadImageFromUrl(payload, data.imageurl, data.title)
              }

              // 💾 Create product
              await payload.create({
                collection: 'battery-products',
                data: {
                  productType: productTypeId,
                  productBrand: brandId,
                  batteryType: batteryTypeId,
                  productSubCategory: subCategoryId,
                  productSize: sizeId,

                  title: normalize(data?.title),
                  pdpTitleOne: normalize(data?.pdptitleone),
                  description: normalize(data?.description),

                  pack: toNum(data?.pack) || '0',
                  productColor: normalize(data?.productcolor),
                  size: mapSize(data?.size) ?? 'normal',
                  tag: mapTag(data?.tag) ?? '',

                  orderno: toNum(data?.orderno) || 0,
                  status: normalize(data?.status) || 'ACTIVE',
                  mediafile: mediaId,

                  details: {
                    showWatt: fixExcelValue(data?.showwatt) || false,
                    watt: toNum(data?.watt),

                    showMah: fixExcelValue(data?.showmah) || false,
                    mah: toNum(data?.mah),

                    showPrice: fixExcelValue(data?.showprice) || false,
                    price: toNum(data.price),

                    showShelfLife: fixExcelValue(data?.showshelflife) || false,
                    shelfLife: toNum(data?.shelfLife),
                  },
                },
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
              collection: 'battery-products',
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
            title: { equals: 'Batteries' },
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
        placeholder: 'Select Product Types.',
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

    // Battery Type
    {
      type: 'relationship',
      relationTo: 'batteryProductTypes',
      label: 'Select Battery Type',
      name: 'batteryType',
      admin: {
        placeholder: 'Select Product Types.',
        condition: (_, siblingData) => {
          return !!siblingData?.productType
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as { productType?: string } | undefined
        if (!siblingData?.productType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'batteryProductTypes',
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

    // Battery Product Sub-Category
    {
      type: 'relationship',
      relationTo: 'productSubCategory',
      label: 'Enter Battery Sub Category',
      name: 'productSubCategory',
      admin: {
        placeholder: 'Enter Battery Sub Category.',
        condition: (_, siblingData) => {
          return !!siblingData?.productType
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as { productType?: string } | undefined
        if (!siblingData?.productType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productSubCategory',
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

    // Product Size
    {
      type: 'relationship',
      relationTo: 'productSize',
      label: 'Select Product Size',
      name: 'productSize',
      admin: {
        placeholder: 'Select Product Size.',
        condition: (_, siblingData) => {
          return !!siblingData?.productType
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as { productType?: string } | undefined
        if (!siblingData?.productType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productSize',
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

    // Battery Pack
    {
      name: 'pack',
      label: 'Enter Battery Pack',
      type: 'text',
    },

    // Product Color
    {
      name: 'productColor',
      label: 'Enter Product Color',
      type: 'text',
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

    // Product Size For Display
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

    // Product Tag For Display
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

    // Product Order No For Display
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
      label: 'Enter Product Specifications For Display In The Cart',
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
          label: 'Show Mah Value',
          required: true,
        },
        {
          type: 'number',
          name: 'mah',
          label: 'mAh',
          admin: {
            condition: (_, siblingData) => {
              return !!siblingData?.showMah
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
        {
          type: 'checkbox',
          name: 'showShelfLife',
          label: 'Show Battery Shelf Life',
          required: true,
        },
        {
          type: 'number',
          name: 'shelfLife',
          label: 'Shelf Life',
          admin: {
            condition: (_, siblingData) => {
              return !!siblingData?.showShelfLife
            },
          },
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
            'src/collections/Buttons/StatusToggle/Products/Battery/BatteryProductActiveButton.tsx',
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
