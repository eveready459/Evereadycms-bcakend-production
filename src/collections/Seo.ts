import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import ExcelJS from 'exceljs'
import { toCamelCase } from '@/script/script'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const Seo: CollectionConfig = {
  slug: 'seo',
  admin: {
    useAsTitle: 'pagetitle',
    defaultColumns: ['pagetitle', 'metatitle', 'metadescription', 'status'],
    group: 'Page Seos',
    components: {
      beforeListTable: ['src/collections/Buttons/BulkUpload/SeoBulkUploadButton.tsx'],
    },
  },
  access: {
    create: Createpermission({ collection: 'seo' }),
    read: Readpermission({ collection: 'seo' }),
    update: Updatepermission({ collection: 'seo' }),
    delete: Deletepermission({ collection: 'seo' }),
  },
  hooks: {
    beforeChange: [
      async ({ req, data, operation }) => {
        const payload = req.payload
        const allDocs = await payload.find({
          collection: 'seo',
          where: {
            slug: { equals: data?.slug || '' },
          },
          limit: 0,
        })
        if (allDocs.totalDocs === 0) {
          data.status = 'ACTIVE'
          return data
        }
        if (data.status === 'ACTIVE') {
          const existingPublished = await payload.find({
            collection: 'seo',
            where: {
              slug: { equals: 'ACTIVE' },
            },
            depth: 0,
          })
          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'seo',
                id: doc.id,
                data: { status: 'INACTIVE' },
              })
            }
          }
        } else {
          data.status = data.status || 'INACTIVE'
        }
        return data
      },
    ],
  },
  endpoints: [
    {
      path: '/filter',
      method: 'get',
      handler: async (req) => {
        try {
          const payload = await getPayload({ config })
          const { slug } = req.query

          const seo = await payload.find({
            collection: 'seo',
            where: {
              slug: { equals: slug },
              status: { equals: 'ACTIVE' },
            },
            limit: 1,
          })

          return Response.json({
            data: seo,
            status: true,
          })
        } catch (err) {
          return Response.json({
            message: 'Failed To Find Active Slug',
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
              if (!data.pagetype) throw new Error('Page Type is missing')
              if (!data.category) throw new Error('Page Category is missing')
              if (!data.pagetitle) throw new Error('Page Title is missing')
              if (!data.slug) throw new Error('Page Slug is missing')
              if (!data.metatitle) throw new Error('Page Meta Title is missing')
              if (!data.metadescription) throw new Error('Page Meta Description is missing')

              const seoData = {
                pageType: data?.pagetype,
                category: data?.category,
                pagetitle: data?.pagetitle,
                slug: data?.slug,
                metatitle: data?.metatitle,
                metadescription: data?.metadescription,
                metakeywords: data?.metakeywords || 'keywords',
                canonicalURL:
                  data?.canonicalurl?.text || `${process.env.WEBSITE_URL}/${data?.slug}`,
              }
              // // 💾 Create Page Seo
              await payload.create({
                collection: 'seo',
                data: seoData,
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
            message: failed.length > 0 ? 'Failed To Bulk Upload Seos' : 'Bulk upload completed',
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
  fields: [
    // Select Page Type
    {
      type: 'select',
      label: 'Select Page Type',
      name: 'pageType',
      options: [
        {
          label: 'Main Page',
          value: 'home',
        },
        {
          label: 'Main Sub Page',
          value: 'sub_page',
        },
        {
          label: 'Product Category Page',
          value: 'category',
        },
        {
          label: 'Product Sub Category Page',
          value: 'sub_category',
        },
        {
          label: 'Product Detail Page',
          value: 'product',
        },
      ],
    },

    {
      type: 'select',
      label: 'Please Select Page Category',
      name: 'category',
      options: [
        // Main Pages
        { label: 'Home Page', value: 'home' },
        { label: 'About', value: 'about' },
        { label: 'Products', value: 'products' },
        { label: 'Innovation', value: 'innovation' },
        { label: 'Presence', value: 'presence' },
        { label: 'Investors', value: 'investors' },
        { label: 'Sustainability', value: 'sustainability' },
        { label: 'News', value: 'news' },
        { label: 'Talent', value: 'talent' },
        { label: 'Contact', value: 'contact' },
        // Product Sub Pages
        // Batteries Sub Pages
        { label: 'Batteries Main Pages', value: 'batteries-main-pages' },
        { label: 'Batteries Sub Pages', value: 'batteries-sub-pages' },
        { label: 'Batteries Products', value: 'batteries-products' },
        // Flashlight Sub Pages
        { label: 'Flashlight Main Pages', value: 'flashlight-main-pages' },
        { label: 'Flashlight Sub Pages', value: 'flashlight-sub-pages' },
        { label: 'Flashlight Products', value: 'flashlight-products' },
        // Lighting Sub Pages
        { label: 'Lighting Main Pages', value: 'lighting-main-pages' },
        { label: 'Lighting Sub Pages', value: 'lighting-sub-pages' },
        { label: 'Lighting Products', value: 'lighting-products' },
        // Mobile Accessories Sub Pages
        { label: 'Mobile Accessories Main Pages', value: 'mobile-accessories-main-pages' },
        { label: 'Mobile Accessories Sub Pages', value: 'mobile-accessories-sub-pages' },
        { label: 'Mobile Accessories Products', value: 'mobile-accessories-products' },
        // Appliances & Accessories Sub Pages
        {
          label: 'Appliances & Accessories Main Pages',
          value: 'appliances-accessories-main-pages',
        },
        { label: 'Appliances & Accessories Sub Pages', value: 'appliances-accessories-sub-pages' },
        { label: 'Appliances & Accessories Products', value: 'appliances-accessories-products' },
        // Home Electricals Sub Pages
        { label: 'Home Electricals Main Pages', value: 'home-electricals-main-pages' },
        { label: 'Home Electricals Sub Pages', value: 'home-electricals-sub-pages' },
        { label: 'Home Electricals Products', value: 'home-electricals-products' },
        // Mosquito Racquets Sub Pages
        { label: 'Mosquito Racquets Main Pages', value: 'mosquito-racquets-main-pages' },
        { label: 'Mosquito Racquets Sub Pages', value: 'mosquito-racquets-sub-pages' },
        { label: 'Mosquito Racquets Products', value: 'mosquito-racquets-products' },
        // Blog Pages
        { label: 'Blog Page', value: 'blog' },
        { label: 'Blog Sub Pages', value: 'blog-sub-pages' },
        // Liquid Vapouriser
        { label: 'Liquid Vaporiser Sub Pages', value: 'liquid-vaporisers-sub-pages' },
      ],
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.pageType),
      },
    },

    {
      label: 'Page Title',
      name: 'pagetitle',
      type: 'text',
      required: true,
      admin: {
        placeholder: 'Enter page title',
      },
    },
    {
      label: 'Page Slug',
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        placeholder: 'Enter Page Slug',
      },
    },
    {
      label: 'Meta Title',
      name: 'metatitle',
      required: true,
      type: 'text',
      admin: {
        placeholder: 'Enter Meta Title',
      },
    },
    {
      label: 'Meta Description',
      name: 'metadescription',
      required: true,
      type: 'text',
      admin: {
        placeholder: 'Enter Meta Description',
      },
    },
    {
      label: 'Meta Keywords',
      name: 'metakeywords',
      type: 'text',
      admin: {
        placeholder: 'Enter meta keywords',
      },
    },
    {
      label: 'Canonical URL',
      name: 'canonicalURL',
      required: true,
      type: 'text',
      admin: {
        placeholder: 'Enter canonical URL',
      },
      hooks: {
        beforeChange: [
          async ({ data, value }) => {
            return value ? value : `${process.env.WEBSITE_URL}/${data?.slug}`
          },
        ],
      },
    },
    {
      label: 'Status',
      name: 'status',
      type: 'text',
      admin: {
        hidden: true,
      },
      defaultValue: 'ACTIVE',
    },
    // Status Toggle
    {
      type: 'ui',
      name: 'seostatus',
      label: 'Publication Status',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/StatusToggle/SeoActiveButton.tsx',
        },
      },
    },
    // Go Back Button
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
