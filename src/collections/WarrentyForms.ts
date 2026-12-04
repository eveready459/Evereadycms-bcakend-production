import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const WarrentyForm: CollectionConfig = {
  slug: 'warrentyForm',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'number', 'productCategory', 'status'],
    group: 'Form',
  },
  access: {
    create: () => true,
    read: Readpermission({ collection: 'warrentyForm' }),
    update: Updatepermission({ collection: 'warrentyForm' }),
    delete: Deletepermission({ collection: 'warrentyForm' }),
  },
  upload: {
    mimeTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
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
      name: 'state',
      label: 'State',
      type: 'text',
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
      name: 'serial',
      label: 'Enter Product Serial Number',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'purchaseDate',
      label: 'Enter Date Of Purchase',
      type: 'text',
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
      name: 'productCategory',
      label: 'Enter Product Category',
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
