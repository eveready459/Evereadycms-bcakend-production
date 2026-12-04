import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const ProductMaterial: CollectionConfig = {
  slug: 'productMaterial',
  admin: {
    useAsTitle: 'title',
    group: 'Products',
  },
  access: {
    create: Createpermission({ collection: 'productMaterial' }),
    read: Readpermission({ collection: 'productMaterial' }),
    update: Updatepermission({ collection: 'productMaterial' }),
    delete: Deletepermission({ collection: 'productMaterial' }),
  },
  fields: [
    // Product Name
    {
      label: 'Enter Title',
      name: 'title',
      type: 'text',
      required: true,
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
      required: true,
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
      required: true,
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

    // Product Power Source
    {
      type: 'relationship',
      name: 'productPowerSource',
      relationTo: 'productPowerSource',
      hasMany: true,
      required: true,
      filterOptions: async () => {
        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productPowerSource',
          where: {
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
          Field: 'src/collections/Buttons/StatusToggle/Products/ProductMaterialActiveButton.tsx',
        },
      },
    },
  ],
}
