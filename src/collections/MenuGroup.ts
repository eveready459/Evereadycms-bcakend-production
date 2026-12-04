import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const MenuGroup: CollectionConfig = {
  slug: 'menu-group',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'menuType', 'status'],
    group: 'Header & Footer',
  },
  access: {
    create: Createpermission({ collection: 'menu-group' }),
    read: Readpermission({ collection: 'menu-group' }),
    update: Updatepermission({ collection: 'menu-group' }),
    delete: Deletepermission({ collection: 'menu-group' }),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Title',
      admin: {
        placeholder: 'Enter menu group type like HEADER, FOOTER, SOCIAL',
      },
      required: true,
    },
    {
      name: 'menuType',
      type: 'text',
      label: 'Menu Type',
      required: true,
      admin: {
        placeholder: 'Enter menu group type like HEADER, FOOTER, SOCIAL',
      },
      hooks: {
        beforeChange: [
          ({ value }) => {
            if (typeof value === 'string') {
              return value.toUpperCase()
            }
            return value
          },
        ],
      },
    },
    {
      label: 'Status',
      name: 'status',
      type: 'text',
      admin: {
        hidden: true,
      },
      defaultValue: 'ACTIVE',
    },
    {
      type: 'ui',
      name: 'seostatus',
      label: 'Publication Status',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/StatusToggle/MenuGroupActiveButton.tsx',
        },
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
