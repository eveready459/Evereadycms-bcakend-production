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

export const FlashlightProducts: CollectionConfig = {
  slug: 'flashlight-products',
  admin: {
    useAsTitle: 'title',
    group: 'Products-Master',
    components: {
      beforeListTable: ['src/collections/Buttons/BulkUpload/FlashlightBulkUploadButton.tsx'],
    },
  },
  access: {
    create: Createpermission({ collection: 'flashlight-products' }),
    read: Readpermission({ collection: 'flashlight-products' }),
    update: Updatepermission({ collection: 'flashlight-products' }),
    delete: Deletepermission({ collection: 'flashlight-products' }),
  },

  endpoints: [
    {
      path: '/filter',
      method: 'get',
      handler: async (req) => {
        try {
          const payload = await getPayload({ config })
          const {
            search,
            size,
            brand,
            material,
            chargingType,
            subsegment,
            lantern,
            source,
            page = 1,
            limit = 9,
          } = req.query

          // Build Payload where query
          const where: Record<string, any> = {
            status: { equals: 'ACTIVE' }, // always filter by active
          }

          // Match Recharge Lantern
          if (lantern) {
            where.rechargeLanterSubFilter = {
              in: (lantern as string).split(','),
            }
          }

          // Match Sub Segment Flashlight Product
          if (subsegment) {
            where.productSubSegment = {
              in: (subsegment as string).split(','),
            }
          }

          // // Match Product Size
          if (size) {
            where.productSize = {
              in: (size as string).split(','),
            }
          }

          // // Match Product Brand
          if (brand) {
            where.productBrand = {
              in: (brand as string).split(','),
            }
          }

          // // Match Product material
          if (material) {
            where.productMaterial = {
              in: (material as string).split(','),
            }
          }

          // // Match Product Charging Type
          if (chargingType) {
            where.productChargingType = {
              in: (chargingType as string).split(','),
            }
          }

          // // Match Product Power Source
          if (source) {
            where.productPowerSource = {
              in: (source as string).split(','),
            }
          }

          // // Match search (title + description)
          if (search) {
            where.or = [{ title: { like: search } }, { description: { like: search } }]
          }

          const products = await payload.find({
            collection: 'flashlight-products',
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
            collection: 'flashlight-products',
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
              title: { equals: 'Flashlight' },
              status: { equals: 'ACTIVE' },
            },
            limit: 1,
          })

          if (!productTypeRes.totalDocs) {
            throw new Error('ProductType "Flashlights" not found')
          }

          const productTypeId = productTypeRes.docs[0].id

          // 🔁 Safe relation resolver
          const getId = async (props: any) => {
            const { title, collection, productType, productsBrand, productChargingType } = props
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

            if (productsBrand) {
              where.productsBrand = {
                in: (productsBrand as string).split(','),
              }
            }

            if (productChargingType) {
              where.productChargingType = {
                in: (productChargingType as string).split(','),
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
              if (!data.productchargingtype) throw new Error('Product Charging Type is missing')
              if (!data.productpowersource) throw new Error('Product Power Source is missing')
              if (!data.productsize) throw new Error('Product Size is missing')
              if (!data.productvariants) throw new Error('Product Variants is missing')

              // 🔗 Relations (safe now)
              const productBrandId = await getId({
                collection: 'productBrand',
                title: data.productbrand,
                productType: productTypeId,
              })

              const productChargingTypeId = await getId({
                title: data.productchargingtype,
                collection: 'productChargingType',
                productType: productTypeId,
                productBrand: productBrandId,
              })

              const productPowerSourceId = await getId({
                title: data.productpowersource,
                collection: 'productPowerSource',
                productType: productTypeId,
                productBrand: productBrandId,
                productChargingType: productChargingTypeId,
              })

              const productSizeId = await getId({
                title: data.productsize,
                collection: 'productSize',
                productType: productTypeId,
                productBrand: productBrandId,
                productChargingType: productChargingTypeId,
              })

              // 🖼️ Image upload
              let mediaId = null
              if (data.imageurl) {
                mediaId = await uploadImageFromUrl(payload, data.imageurl, data.title)
              }

              const productValue: any = {
                productType: productTypeId,
                productBrand: productBrandId,
                productChargingType: productChargingTypeId,
                productPowerSource: productPowerSourceId,
                productSize: productSizeId,
                productVariants: data?.productVariants,

                title: normalize(data?.title),
                pdpTitleOne: normalize(data?.pdptitleone),
                description: normalize(data?.description),

                size: mapSize(data?.size) || 'normal',
                tag: mapTag(data?.tag) || '',

                orderno: toNum(data?.orderno) || 0,
                mediafile: mediaId,

                details: {
                  showPrice: fixExcelValue(data?.showprice) || false,
                  price: toNum(data?.price),
                },
              }
              if (data.powercellsubpage) {
                productValue.powercellSubPage = await getId({
                  title: data.powercellsubpage,
                  collection: 'flashlightPowercellSubFilter',
                  productType: productTypeId,
                  productBrand: productBrandId,
                  productChargingType: productChargingTypeId,
                })
              }

              if (data.rechargelantersubfilter) {
                productValue.rechargeLanterSubFilter = await getId({
                  title: data.rechargelantersubfilter,
                  collection: 'flashlightLanternSubFilter',
                  productType: productTypeId,
                  productBrand: productBrandId,
                  productChargingType: productChargingTypeId,
                })
              }

              if (data.productmaterial) {
                productValue.productMaterial = await getId({
                  title: data.productmaterial,
                  collection: 'productMaterial',
                  productType: productTypeId,
                  productBrand: productBrandId,
                  productChargingType: productChargingTypeId,
                })
              }

              if (data.productsubsegment) {
                productValue.productSubSegment = await getId({
                  title: data.productsubsegment,
                  collection: 'flashlightSubSegment',
                  productChargingType: productChargingTypeId,
                })
              }
              // 💾 Create product
              await payload.create({
                collection: 'flashlight-products',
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
              collection: 'flashlight-products',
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
            title: { equals: 'Flashlight' },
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

    // Product Brand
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

    // Product Charging Type
    {
      type: 'relationship',
      relationTo: 'productChargingType',
      label: 'Select Product Charging Type',
      name: 'productChargingType',
      admin: {
        placeholder: 'Select Product Charging Type.',
        condition: (_, siblingData) => {
          return !!siblingData?.productType && !!siblingData?.productBrand
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as
          | { productType?: string; productBrand?: string }
          | undefined
        if (!siblingData?.productType) return false
        if (!siblingData?.productBrand) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productChargingType',
          where: {
            productType: { equals: siblingData?.productType },
            productsBrand: { equals: siblingData?.productBrand },
            status: { equals: 'ACTIVE' },
          },
          depth: 2,
          limit: 0,
        })

        if (result.totalDocs === 0) return false // 👈 hide if empty

        const submenuIDs = result.docs.map((doc) => doc.id)
        return {
          id: { in: submenuIDs },
        }
      },
    },

    // Product Power Source
    {
      type: 'relationship',
      relationTo: 'productPowerSource',
      label: 'Select Product Power Source',
      name: 'productPowerSource',
      admin: {
        placeholder: 'Select Product Power Source.',
        condition: (_, siblingData) => {
          return !!siblingData?.productType
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as { productType?: string } | undefined
        if (!siblingData?.productType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productPowerSource',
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
          return (
            !!siblingData?.productType &&
            !!siblingData?.productBrand &&
            !!siblingData?.productChargingType
          )
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as
          | { productType?: string; productBrand?: string; productChargingType?: string }
          | undefined
        if (!siblingData?.productType) return false
        if (!siblingData?.productBrand) return false
        if (!siblingData?.productChargingType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productSize',
          where: {
            productType: { equals: siblingData?.productType },
            productsBrand: {
              in: siblingData?.productBrand,
            },
            productChargingType: { in: siblingData?.productChargingType },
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

    // Product Material
    {
      type: 'relationship',
      relationTo: 'productMaterial',
      label: 'Select Product Material',
      name: 'productMaterial',
      admin: {
        placeholder: 'Select Product Material.',
        condition: (_, siblingData) => {
          return (
            !!siblingData?.productType &&
            !!siblingData?.productBrand &&
            !!siblingData?.productChargingType
          )
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as
          | { productType?: string; productBrand?: string; productChargingType?: string }
          | undefined
        if (!siblingData?.productType) return false
        if (!siblingData?.productBrand) return false
        if (!siblingData?.productChargingType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productMaterial',
          where: {
            productType: { equals: siblingData?.productType },
            productsBrand: {
              in: siblingData?.productBrand,
            },
            productChargingType: { in: siblingData?.productChargingType },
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

    // Product Sub-Segment
    {
      name: 'productSubSegment',
      label: 'Select Product Sub-Segment',
      type: 'relationship',
      relationTo: 'flashlightSubSegment',
      admin: {
        placeholder: 'Select Product Sub-Segment.',
        condition: (_, siblingData) => {
          return !!siblingData?.productChargingType
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as { productChargingType?: string } | undefined
        if (!siblingData?.productChargingType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'flashlightSubSegment',
          where: {
            productChargingType: { equals: siblingData?.productChargingType },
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

    // Powercell Sub Page Filter
    {
      name: 'powercellSubPage',
      label: 'Select PowerCell Products Sub-Page Filter',
      type: 'relationship',
      relationTo: 'flashlightPowercellSubFilter',
      admin: {
        placeholder: 'Select Product Sub-Segment.',
        condition: (_, siblingData) => {
          return (
            !!siblingData?.productType &&
            !!siblingData?.productBrand &&
            !!siblingData?.productChargingType
          )
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as
          | { productType?: string; productBrand?: string; productChargingType?: string }
          | undefined
        if (!siblingData?.productType) return false
        if (!siblingData?.productBrand) return false
        if (!siblingData?.productChargingType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'flashlightPowercellSubFilter',
          where: {
            productType: { equals: siblingData?.productType },
            productsBrand: {
              in: siblingData?.productBrand,
            },
            productChargingType: { in: siblingData?.productChargingType },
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

    // Rechargeable Lantern Sub Page Filter
    {
      name: 'rechargeLanterSubFilter',
      label: 'Select Rechargeable Lantern Products Sub-Page Filter',
      type: 'relationship',
      relationTo: 'flashlightLanternSubFilter',
      admin: {
        placeholder: 'Select Product Sub-Segment.',
        condition: (_, siblingData) => {
          return (
            !!siblingData?.productType &&
            !!siblingData?.productBrand &&
            !!siblingData?.productChargingType
          )
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as
          | { productType?: string; productBrand?: string; productChargingType?: string }
          | undefined
        if (!siblingData?.productType) return false
        if (!siblingData?.productBrand) return false
        if (!siblingData?.productChargingType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'flashlightLanternSubFilter',
          where: {
            productType: { equals: siblingData?.productType },
            productsBrand: {
              in: siblingData?.productBrand,
            },
            productChargingType: { in: siblingData?.productChargingType },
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
      label: 'Enter Product Vaiant',
      name: 'productVariants',
      admin: {
        placeholder: 'Enter Product Variants.',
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

    // Product Special Features List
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

    // Product Photoshoot Type
    {
      name: 'photoshootType',
      label: 'Select Phototshoot Type',
      type: 'text',
    },

    // Product Size For Frontend Ui Display Normal || Large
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
          editor: lexicalEditor({
            features: () => [BoldFeature(), FixedToolbarFeature()],
          }),
        },
        {
          type: 'upload',
          name: 'icon',
          relationTo: 'iconMedia',
          label: 'Upload Icon',
        },
      ],
    },

    // Product Price
    {
      type: 'group',
      name: 'details',
      label: 'Product Details',
      fields: [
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
    // Toggle Status
    {
      type: 'ui',
      name: 'IsActiveUI',
      admin: {
        position: 'sidebar',
        components: {
          Field:
            'src/collections/Buttons/StatusToggle/Products/Flashlight/FlashlightProductActiveButton.tsx',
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
