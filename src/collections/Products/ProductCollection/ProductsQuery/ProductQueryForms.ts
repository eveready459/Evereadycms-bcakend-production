import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const ProductQueryForm: CollectionConfig = {
  slug: 'productQueryForm',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'mobile'],
    group: 'Form',
  },
  access: {
    create: Createpermission({ collection: 'productQueryForm' }),
    read: Readpermission({ collection: 'productQueryForm' }),
    update: Updatepermission({ collection: 'productQueryForm' }),
    delete: Deletepermission({ collection: 'productQueryForm' }),
  },
  fields: [
    {
      type: 'text',
      name: 'name',
      label: 'Enter Name',
      admin: {
        readOnly: true,
      },
    },
    {
      type: 'number',
      name: 'mobile',
      label: 'Enter Mobile No.',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'email',
      type: 'email',
      label: 'Email ID',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'city',
      label: 'City',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'pincode',
      label: 'Enter PinCode',
      type: 'number',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'comments',
      label: 'Enter Comment',
      type: 'textarea',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'product',
      label: 'Enter Product Name',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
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
