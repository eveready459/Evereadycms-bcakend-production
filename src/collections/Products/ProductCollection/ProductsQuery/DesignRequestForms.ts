import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const DesignRequestForm: CollectionConfig = {
  slug: 'designRequestForm',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'mobile'],
    group: 'Form',
  },
  access: {
    create: Createpermission({ collection: 'designRequestForm' }),
    read: Readpermission({ collection: 'designRequestForm' }),
    update: Updatepermission({ collection: 'designRequestForm' }),
    delete: Deletepermission({ collection: 'designRequestForm' }),
  },
  upload: {
    mimeTypes: ['application/pdf'],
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
      name: 'requirement',
      label: 'Design Required For',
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
      name: 'comments',
      label: 'Enter Comments',
      type: 'textarea',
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
