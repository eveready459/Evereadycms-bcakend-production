import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const Year: CollectionConfig = {
  slug: 'year',
  admin: {
    useAsTitle: 'year',
    group: 'Years',
  },
  access: {
    create: Createpermission({ collection: 'year' }),
    read: Readpermission({ collection: 'year' }),
    update: Updatepermission({ collection: 'year' }),
    delete: Deletepermission({ collection: 'year' }),
  },
  fields: [
    {
      label: 'Enter Year',
      name: 'year',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      type: 'text',
      name: 'status',
      defaultValue: 'ACTIVE',
      admin: {
        hidden: true, // hides from admin UI but stores in DB
      },
    },
    {
      type: 'ui',
      name: 'IsActiveUI',
      label: 'Active Status',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/StatusToggle/YearActiveButton.tsx',
        },
      },
    },
  ],
}
