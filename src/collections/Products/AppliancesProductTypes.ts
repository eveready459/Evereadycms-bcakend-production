import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const AppliancesProductTypes: CollectionConfig = {
  slug: 'appliancesProductTypes',
  admin: {
    useAsTitle: 'title',
    group: 'Appliances-Products-Groups',
  },
  access: {
    create: Createpermission({ collection: 'appliancesProductTypes' }),
    read: Readpermission({ collection: 'appliancesProductTypes' }),
    update: Updatepermission({ collection: 'appliancesProductTypes' }),
    delete: Deletepermission({ collection: 'appliancesProductTypes' }),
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
      name: 'productCategory',
      relationTo: 'productCategory',
      label: 'Select Product Category',
      required: true,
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
      name: 'productSubCategory',
      label: 'Select Product Sub Category',
      relationTo: 'productSubCategory',
      required: true,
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
            'src/collections/Buttons/StatusToggle/Products/Appliances/AppliancesProductTypeActiveButton.tsx',
        },
      },
    },
  ],
}
