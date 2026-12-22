import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const SubMenu: CollectionConfig = {
  slug: 'sub-menu',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'menugroup', 'menu', 'link', 'status'],
    group: 'Header & Footer',
  },
  access: {
    create: Createpermission({ collection: 'sub-menu' }),
    read: Readpermission({ collection: 'sub-menu' }),
    update: Updatepermission({ collection: 'sub-menu' }),
    delete: Deletepermission({ collection: 'sub-menu' }),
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
    },
    {
      name: 'menugroup',
      type: 'relationship',
      relationTo: 'menu-group',
      label: 'Menu Group',
      required: true,
      admin: {
        placeholder: 'Select Parent Menu-group like HEADER, FOOTER',
      },
    },
    {
      name: 'menu',
      type: 'relationship',
      relationTo: 'menu',
      label: 'Menu',
      required: true,
      admin: {
        placeholder: 'Select Parent Menu group like ABOUT US, PRODUCT, CONTACT ',
        condition: (_, siblingData) => {
          return !!siblingData?.menugroup
        },
      },
      filterOptions: async (options) => {
        const siblingData = options?.siblingData as { menugroup?: string } | undefined
        if (!siblingData?.menugroup) return false

        const localPayload = await getPayload({ config })

        const result = await localPayload.find({
          collection: 'menu',
          where: {
            menuType: { equals: siblingData?.menugroup },
            status: { equals: 'ACTIVE' },
          },
          depth: 0,
        })
        const submenuIDs = result.docs.map((doc) => doc.id)

        return {
          id: { in: submenuIDs },
        }
      },
    },
    {
      type: 'checkbox',
      name: 'hasInternalMenus',
      label: 'Has Internal Menus?',
      defaultValue: false,
    },
    {
      type: 'array',
      name: 'internalMenuItems',
      label: 'Internal Menu Items',
      admin: {
        condition: (_, siblingData) => {
          return !!siblingData?.hasInternalMenus
        },
      },
      fields: [
        {
          type: 'text',
          name: 'submenuLabel',
          label: 'Submenu Label',
        },
        {
          type: 'checkbox',
          name: 'useInternalLink',
          label: 'Use Internal Link',
        },
        {
          type: 'text',
          name: 'submenuLinkPath',
          label: 'Link URL or Internal Path',
          validate: (
            value: string | string[] | null | undefined,
            { siblingData }: { siblingData?: any },
          ): string | true => {
            const isInternal = siblingData?.useInternalLink
            const link = siblingData?.submenuLinkPath

            if (isInternal) {
              if (typeof link !== 'string' || !link.startsWith('/')) {
                return 'Internal links must start with a forward slash (e.g., /about-us)'
              }
            } else {
              const isValid = typeof link === 'string' && /^https:\/\/.+/.test(link)
              if (!isValid) {
                return 'External URLs must start with https://'
              }
            }

            return true
          },
        },
        {
          type: 'checkbox',
          name: 'hasInternalLink',
          label: 'Has Internal Link?',
        },
        {
          type: 'array',
          name: 'subLinks',
          label: 'Enter Sub Links',
          admin: {
            condition: (_, siblingData) => {
              return !!siblingData?.hasInternalLink
            },
          },
          fields: [
            {
              type: 'text',
              name: 'sublinkLabel',
              label: 'Sublink Label',
            },
            {
              type: 'checkbox',
              name: 'useSubInternalLink',
              label: 'Use Sub Internal Link',
            },
            {
              type: 'text',
              name: 'subLevelLinkPath',
              label: 'Link URL or Internal Path',
              validate: (
                value: string | string[] | null | undefined,
                { siblingData }: { siblingData?: any },
              ): string | true => {
                const isInternal = siblingData?.useSubInternalLink
                const link = siblingData?.subLevelLinkPath

                if (isInternal) {
                  if (typeof link !== 'string' || !link.startsWith('/')) {
                    return 'Internal links must start with a forward slash (e.g., /about-us)'
                  }
                } else {
                  const isValid = typeof link === 'string' && /^https:\/\/.+/.test(link)
                  if (!isValid) {
                    return 'External URLs must start with https://'
                  }
                }

                return true
              },
            },
          ],
        },
      ],
    },
    {
      name: 'isInternal',
      type: 'checkbox',
      label: 'Is this an Internal Menu?',
      defaultValue: false,
    },
    {
      name: 'disableRedirect',
      type: 'checkbox',
      label: 'Disable Redirection?',
      defaultValue: false,
    },
    {
      name: 'link',
      type: 'text',
      label: 'URL',
      defaultValue: '',
      admin: {
        placeholder: 'Enter URL for the menu item',
        condition: (data) => !data?.disableRedirect,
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
          Field: 'src/collections/Buttons/StatusToggle/SubMenuActiveButton.tsx',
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
