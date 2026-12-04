import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const FlashlightPowercellSubFilter: CollectionConfig = {
  slug: 'flashlightPowercellSubFilter',
  admin: {
    useAsTitle: 'title',
    group: 'Flashlight-Products-Groups',
  },
  access: {
    create: Createpermission({ collection: 'flashlightPowercellSubFilter' }),
    read: Readpermission({ collection: 'flashlightPowercellSubFilter' }),
    update: Updatepermission({ collection: 'flashlightPowercellSubFilter' }),
    delete: Deletepermission({ collection: 'flashlightPowercellSubFilter' }),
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
      type: 'relationship',
      name: 'productChargingType',
      relationTo: 'productChargingType',
      hasMany: true,
      required: true,
      filterOptions: async (options) => {
        const data = options?.data as { productsBrand?: string } | undefined
        if (!data?.productsBrand) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'productChargingType',
          where: {
            productsBrand: { equals: data?.productsBrand },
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
    // Toggle Status
    {
      type: 'ui',
      name: 'IsActiveUI',
      admin: {
        position: 'sidebar',
        components: {
          Field:
            'src/collections/Buttons/StatusToggle/Products/Flashlight/FlashlightPowercellSubFilterActiveButton.tsx',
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
