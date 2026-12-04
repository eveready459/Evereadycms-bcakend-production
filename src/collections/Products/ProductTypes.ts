import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const ProductTypes: CollectionConfig = {
  slug: 'productTypes',
  admin: {
    useAsTitle: 'title',
    group: 'Products',
  },
  access: {
    create: Createpermission({ collection: 'productTypes' }),
    read: Readpermission({ collection: 'productTypes' }),
    update: Updatepermission({ collection: 'productTypes' }),
    delete: Deletepermission({ collection: 'productTypes' }),
  },
  fields: [
    {
      label: 'Enter Title',
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: '',
      unique: true,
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
          Field: 'src/collections/Buttons/StatusToggle/Products/ProductTypesActiveButton.tsx',
        },
      },
    },
  ],
}
