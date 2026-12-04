import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const MediaBanner: CollectionConfig = {
  slug: 'bannerMedia',
  admin: {
    group: 'Media',
  },
  access: {
    create: Createpermission({ collection: 'bannerMedia' }),
    read: () => true,
    update: Updatepermission({ collection: 'bannerMedia' }),
    delete: Deletepermission({ collection: 'bannerMedia' }),
  },
  upload: {
    mimeTypes: [
      // Images
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/svg+xml',
      'image/x-icon',
      'image/gif',
      // Videos
      'video/mp4',
      'video/webm',
      'video/ogg',
      'video/quicktime',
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
