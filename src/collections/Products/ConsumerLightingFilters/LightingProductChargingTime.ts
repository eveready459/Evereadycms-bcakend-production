import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const LightingProductChargingTime: CollectionConfig = {
  slug: 'lightingProductChargingTime',
  admin: {
    useAsTitle: 'title',
    group: 'Consumer Lighting Special Filters',
  },

  access: {
    create: Createpermission({ collection: 'lightingProductChargingTime' }),
    read: Readpermission({ collection: 'lightingProductChargingTime' }),
    update: Updatepermission({ collection: 'lightingProductChargingTime' }),
    delete: Deletepermission({ collection: 'lightingProductChargingTime' }),
  },

  fields: [
    {
      label: 'Enter Product Brand',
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
      relationTo: 'productCategory',
      name: 'productCategory',
      label: 'Select Product Category',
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
        })
        const submenuIDs = result.docs.map((doc) => doc.id)

        return {
          id: { in: submenuIDs },
        }
      },
    },
    {
      type: 'relationship',
      relationTo: 'productSubCategory',
      name: 'productSubCategory',
      label: 'Select Product Sub Category',
      hasMany: true,
      admin: {
        placeholder: 'Select Product Sub Category.',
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
          depth: 0,
        })
        const submenuIDs = result.docs.map((doc) => doc.id)

        return {
          id: { in: submenuIDs },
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
            'src/collections/Buttons/StatusToggle/Products/Lighting/Filters/LightingProductChargingTimeActiveButton.tsx',
        },
      },
    },
  ],
}
