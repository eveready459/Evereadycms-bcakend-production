import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const Social: CollectionConfig = {
  slug: 'social',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    create: Createpermission({ collection: 'social' }),
    read: Readpermission({ collection: 'social' }),
    update: Updatepermission({ collection: 'social' }),
    delete: Deletepermission({ collection: 'social' }),
  },
  fields: [
    {
      label: 'Enter Title',
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: '',
    },
    {
      label: 'Enter Description',
      name: 'description',
      type: 'text',
      required: true,
      defaultValue: '',
    },
    {
      type: 'upload',
      relationTo: 'media',
      label: 'Upload Image/Video',
      name: 'mediafile',
      required: true,
    },
    {
      type: 'checkbox',
      name: 'IsActive',
      label: 'Is Active',
      defaultValue: true,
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
          Field: 'src/collections/Buttons/FeaturesActiveButton.tsx',
        },
      },
    },
  ],
}
