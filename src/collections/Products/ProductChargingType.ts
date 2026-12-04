import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const ProductChargingType: CollectionConfig = {
  slug: 'productChargingType',
  admin: {
    useAsTitle: 'title',
    group: 'Products',
  },
  access: {
    create: Createpermission({ collection: 'productChargingType' }),
    read: Readpermission({ collection: 'productChargingType' }),
    update: Updatepermission({ collection: 'productChargingType' }),
    delete: Deletepermission({ collection: 'productChargingType' }),
  },
  fields: [
    {
      label: 'Enter Title',
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: '',
    },
    {
      type: 'relationship',
      name: 'productType',
      relationTo: 'productTypes',
      required: true,
    },
    {
      type: 'relationship',
      name: 'productsBrand',
      relationTo: 'productBrand',
      required: true,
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
        })

        const categoryIDs = result.docs.map((doc) => doc.id)

        return {
          id: { in: categoryIDs },
        }
      },
    },
    {
      label: 'Status',
      name: 'status',
      type: 'text',
      defaultValue: 'ACTIVE',
      admin: {
        hidden: true,
      },
    },
    {
      type: 'ui',
      name: 'IsActiveUI',
      admin: {
        position: 'sidebar',
        components: {
          Field:
            'src/collections/Buttons/StatusToggle/Products/ProductChargingTypeActiveButton.tsx',
        },
      },
    },
  ],
}
