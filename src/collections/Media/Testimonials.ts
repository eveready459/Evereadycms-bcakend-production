import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const MediaTestimonials: CollectionConfig = {
  slug: 'testimonialsMedia',
  admin: {
    group: 'Media',
  },
  access: {
    create: Createpermission({ collection: 'testimonialsMedia' }),
    read: () => true,
    update: Updatepermission({ collection: 'testimonialsMedia' }),
    delete: Deletepermission({ collection: 'testimonialsMedia' }),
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
