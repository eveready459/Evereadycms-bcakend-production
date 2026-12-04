import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const FeedBackForms: CollectionConfig = {
  slug: 'feedbackForm',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'number', 'section', 'status'],
    group: 'Form',
  },
  access: {
    create: Createpermission({ collection: 'feedbackForm' }),
    read: Readpermission({ collection: 'feedbackForm' }),
    update: Updatepermission({ collection: 'feedbackForm' }),
    delete: Deletepermission({ collection: 'feedbackForm' }),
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
      name: 'address',
      label: 'Enter Address',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'product',
      label: 'Enter Product name',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'reason',
      label: 'Enter The Reason For Contact',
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
