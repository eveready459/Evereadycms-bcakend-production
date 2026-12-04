import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
export const Role: CollectionConfig = {
  slug: 'role',
  admin: {
    useAsTitle: 'label',
    group: 'Authentication',
  },
  access: {
    create: Createpermission({ collection: 'role' }),
    read: Readpermission({ collection: 'role' }),
    update: Updatepermission({ collection: 'role' }),
    delete: Deletepermission({ collection: 'role' }),
  },
  fields: [
    {
      name: 'label',
      label: 'User Role Name',
      type: 'text',
      admin: {
        placeholder: 'Enter role name (e.g., Administrator, Editor, Viewer)',
      },
      required: true,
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
      name: 'value',
      label: 'User Role Identifier',
      type: 'text',
      admin: {
        placeholder: 'Enter role value (e.g., admin, editor, viewer)',
      },
      required: true,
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
      name: 'permissions',
      type: 'json',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'collections',
      label: 'Collection Permissions',
      type: 'ui',
      admin: {
        components: {
          Field: 'src/collections/Buttons/Admin/AllowedCollectionsSelector.tsx',
        },
      },
    },
  ],
}
