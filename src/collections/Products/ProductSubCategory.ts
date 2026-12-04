import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const ProductSubCategory: CollectionConfig = {
  slug: 'productSubCategory',
  admin: {
    useAsTitle: 'title',
    group: 'Products',
  },
  access: {
    create: Createpermission({ collection: 'productSubCategory' }),
    read: Readpermission({ collection: 'productSubCategory' }),
    update: Updatepermission({ collection: 'productSubCategory' }),
    delete: Deletepermission({ collection: 'productSubCategory' }),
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
      relationTo: 'productTypes',
      name: 'productType',
      label: 'Select Product Type',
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
      type: 'upload',
      relationTo: 'iconMedia',
      name: 'icon',
      label: 'Upload Icon Image',
      required: true,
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
          Field: 'src/collections/Buttons/StatusToggle/Products/ProductSubCategoryActiveButton.tsx',
        },
      },
    },
  ],
}
