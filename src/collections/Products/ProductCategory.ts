import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const ProductCategory: CollectionConfig = {
  slug: 'productCategory',
  admin: {
    useAsTitle: 'title',
    group: 'Products',
  },
  access: {
    create: Createpermission({ collection: 'productCategory' }),
    read: Readpermission({ collection: 'productCategory' }),
    update: Updatepermission({ collection: 'productCategory' }),
    delete: Deletepermission({ collection: 'productCategory' }),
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
          Field: 'src/collections/Buttons/StatusToggle/Products/ProductCategoryActiveButton.tsx',
        },
      },
    },
  ],
}
