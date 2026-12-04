import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const ProductSize: CollectionConfig = {
  slug: 'productSize',
  admin: {
    useAsTitle: 'title',
    group: 'Products',
  },
  access: {
    create: Createpermission({ collection: 'productSize' }),
    read: Readpermission({ collection: 'productSize' }),
    update: Updatepermission({ collection: 'productSize' }),
    delete: Deletepermission({ collection: 'productSize' }),
  },
  fields: [
    {
      label: 'Enter Title',
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: '',
    },
    // Product Type
    {
      type: 'relationship',
      name: 'productType',
      relationTo: 'productTypes',
      required: true,
    },
    // Product Brand
    {
      type: 'relationship',
      name: 'productsBrand',
      relationTo: 'productBrand',
      hasMany: true,
      filterOptions: async (options) => {
        const data = options?.data as { productType?: string } | undefined
        if (!data?.productType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productBrand',
          where: {
            productType: { equals: data?.productType },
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
    // Product Charging Type
    {
      type: 'relationship',
      name: 'productChargingType',
      relationTo: 'productChargingType',
      hasMany: true,
      filterOptions: async (options) => {
        const data = options?.data as { productsBrand?: string[] } | undefined

        if (!data?.productsBrand || data.productsBrand.length === 0) {
          return false
        }
        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productChargingType',
          where: {
            productsBrand: { in: data?.productsBrand },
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
    // Battery Product Type
    {
      type: 'relationship',
      name: 'batteryProductType',
      relationTo: 'batteryProductTypes',
      hasMany: true,
      filterOptions: async (options) => {
        const data = options?.data as { productsBrand?: string[] } | undefined

        if (!data?.productsBrand || data.productsBrand.length === 0) {
          return false
        }
        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'batteryProductTypes',
          where: {
            productBrand: { in: data?.productsBrand },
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
    // Product Size Icon Media
    {
      type: 'upload',
      relationTo: 'iconMedia',
      name: 'icon',
      label: 'Upload Icon Image',
    },
    // Product Status Details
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
          Field: 'src/collections/Buttons/StatusToggle/Products/ProductSizeActiveButton.tsx',
        },
      },
    },
  ],
}
