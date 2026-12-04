import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const NewLaunches: CollectionConfig = {
  slug: 'newLaunches',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    create: Createpermission({ collection: 'newLaunches' }),
    read: Readpermission({ collection: 'newLaunches' }),
    update: Updatepermission({ collection: 'newLaunches' }),
    delete: Deletepermission({ collection: 'newLaunches' }),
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
      type: 'array',
      name: 'products',
      label: 'Launched Products',
      required: true,
      fields: [
        // Product Name
        {
          label: 'Enter Title',
          name: 'title',
          type: 'text',
          required: true,
          defaultValue: '',
        },
        // Product Description
        {
          label: 'Enter Description',
          name: 'description',
          type: 'text',
          required: true,
          defaultValue: '',
        },
        // Product Media
        {
          type: 'upload',
          relationTo: 'productsMedia',
          label: 'Upload Image/Video',
          name: 'mediafile',
          required: true,
        },
        {
          type: 'text',
          name: 'url',
          label: 'Enter Redirection Url',
          required: true,
        },
      ],
    },

    // Status
    {
      label: 'Status',
      name: 'status',
      type: 'text',
      admin: {
        hidden: true,
      },
      defaultValue: 'ACTIVE',
    },
    // Status Toggle

    {
      type: 'ui',
      name: 'seostatus',
      label: 'Publication Status',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/StatusToggle/NewLaunchesActiveButton.tsx',
        },
      },
    },
    // Back Button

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
