import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

 
export const Menu: CollectionConfig = {
  slug: 'menu',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'menuType', 'link', 'status'],
    group: 'Header & Footer',
  },
   access: {
    create: Createpermission({ collection: 'menu' }),
    read: Readpermission({ collection: 'menu' }),
    update: Updatepermission({ collection: 'menu' }),
    delete: Deletepermission({ collection: 'menu' }),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Title',
      admin: {
        placeholder: 'Enter menu type like ABOUT US, PRODUCT, CONTACT',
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
      name: 'menuType',
      type: 'relationship',
      relationTo: 'menu-group',
      label: 'Menu Type',
      required: true,
      admin: {
        placeholder: 'Select menu group like HEADER, FOOTER, SOCIAL',
      },
      filterOptions: () => ({
        status: { equals: 'ACTIVE' },
      }),
    },
    {
      name: 'isParent',
      type: 'checkbox',
      label: 'Is this a Parent Menu?',
      defaultValue: false,
    },
    {
      name: 'isInternal',
      type: 'checkbox',
      label: 'Is this an Internal Menu?',
      defaultValue: false,
      admin: {
        condition: (data) => !data?.isParent,
      },
    },
    {
      name: 'disableRedirect',
      type: 'checkbox',
      label: 'Disable Redirection?',
      defaultValue: false,
      admin: {
        condition: (data) => !data?.isParent,
      },
    },
    {
      name: 'link',
      type: 'text',
      label: 'URL',
      defaultValue: '',
      admin: {
        placeholder: 'Enter URL for the menu item',
        condition: (data) => !data?.isParent && !data?.disableRedirect,
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (data?.disableRedirect) {
              return '#'
            }
            return value
          },
        ],
      },
      validate: (
        value: string | string[] | null | undefined,
        { data }: { data?: any },
      ): string | true => {
        if (data?.isParent) return true

        // When redirection is disabled, must be '#'
        if (data?.disableRedirect) {
          if (value !== '#') {
            return 'When redirection is disabled, the URL must be "#"'
          }
          return true
        }

        if (data?.isInternal) {
          if (typeof value !== 'string' || !value.startsWith('/')) {
            return 'Internal URLs must start with a forward slash, e.g., /about-us'
          }
        } else {
          const isValid = typeof value === 'string' && /^https:\/\/.+/.test(value)
          if (!isValid) {
            return 'External URLs must start with https://'
          }
        }
        return true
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
          Field: 'src/collections/Buttons/StatusToggle/MenuActiveButton.tsx',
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
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data?.isParent) {
          data.isInternal = false
          data.url = ''
        }
        return data
      },
    ],
  },
}
