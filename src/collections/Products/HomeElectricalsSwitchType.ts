import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'

import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const HomeElectricalsSwitchType: CollectionConfig = {
  slug: 'homeElectricalsSwitchType',
  admin: {
    useAsTitle: 'title',
    group: 'Home Electrical Products Groups',
  },
  access: {
    create: Createpermission({ collection: 'homeElectricalsSwitchType' }),
    read: Readpermission({ collection: 'homeElectricalsSwitchType' }),
    update: Updatepermission({ collection: 'homeElectricalsSwitchType' }),
    delete: Deletepermission({ collection: 'homeElectricalsSwitchType' }),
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
      filterOptions: {
        status: {
          equals: 'ACTIVE',
        },
      },
    },
    // Product Category
    {
      type: 'relationship',
      name: 'productCategory',
      relationTo: 'productCategory',
      required: true,
      filterOptions: async (options) => {
        const data = options?.data as { productType?: string } | undefined
        if (!data?.productType) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productCategory',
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
            'src/collections/Buttons/StatusToggle/Products/HomeElectricals/HomeElectricalsSwitchTypeActiveButton.tsx',
        },
      },
    },
  ],
}
