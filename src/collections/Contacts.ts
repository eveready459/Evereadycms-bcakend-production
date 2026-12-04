import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

 
export const Contacts: CollectionConfig = {
  slug: 'contacts',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'number', 'resume', 'status'],
    group: 'Form',
  },
   access: {
    create: Createpermission({ collection: 'contacts' }),
    read: Readpermission({ collection: 'contacts' }),
    update: Updatepermission({ collection: 'contacts' }),
    delete: Deletepermission({ collection: 'contacts' }),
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
      name: 'number',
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
      label: 'State Applied For',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'position',
      label: 'Function Applied For',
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
