import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
export const MediaIcons: CollectionConfig = {
  slug: 'iconMedia',
  admin: {
    group: 'Media',
  },
  access: {
    create: Createpermission({ collection: 'iconMedia' }),
    read: () => true,
    update: Updatepermission({ collection: 'iconMedia' }),
    delete: Deletepermission({ collection: 'iconMedia' }),
  },
  upload: {
    mimeTypes: [
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/svg+xml',
      'image/x-icon',
      'image/gif',
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
}
