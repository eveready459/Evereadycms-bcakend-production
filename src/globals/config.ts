import { GlobalConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'

export const GlobalSetting: GlobalConfig = {
  slug: 'global-settings',
  versions: {
    drafts: {
      validate: true,
    },
    max: 10,
  },
  access: {
    read: ({ req }) => {
      if (req.user) return true
      return {
        _status: {
          equals: 'draft',
        },
      }
    },
  },
  fields: [
    {
      type: 'group',
      name: 'logo',
      label: ' Company Logo Settings',
      fields: [
        {
          name: 'companylogo',
          type: 'upload',
          relationTo: 'media',
          label: 'Company Logo',
          required: true,
          admin: {
            description: 'Upload the Company logo for the website.',
          },
        },
        {
          name: 'companylogourl',
          type: 'text',
          label: 'Website Logo URL',
          admin: {
            description: 'Enter the URL for the logo, if it should link to a specific page.',
          },
          defaultValue: '/',
          validate: (value: string | string[] | null | undefined, { data }: { data?: any }) => {
            if (typeof value !== 'string') {
              return 'URL must be a string'
            }
            if (!value?.startsWith('/')) {
              return 'Internal URLs must start with a forward slash, e.g., /about-us'
            }
            return true
          },
        },
      ],
    },
    {
      type: 'group',
      name: 'faviconicon',
      label: ' Company Favicon Settings',
      fields: [
        {
          name: 'companyfavicon',
          type: 'upload',
          relationTo: 'media',
          label: 'Company Favicon Icon',
          required: true,
          admin: {
            description: 'Upload the Company Favicon Icon for the website.',
          },
        },
      ],
    },
    {
      name: 'headerNavigationMenus',
      type: 'array',
      label: 'Header Navigation Menus',
      fields: [
        {
          name: 'headermenu',
          type: 'relationship',
          relationTo: 'menu',
          required: true,
          label: 'Menu',
          filterOptions: async () => {
            const localPayload = await getPayload({ config })

            const headerGroups = await localPayload.find({
              collection: 'menu-group',
              where: {
                menuType: { equals: 'HEADER' },
                status: { equals: true },
              },
              depth: 0,
            })

            const headerGroupIDs = headerGroups.docs.map((group) => group.id)

            return {
              menuType: { in: headerGroupIDs },
              status: { equals: true },
              disabled: { equals: false },
            }
          },
        },
        // {
        //   name: 'headersubmenus',
        //   type: 'relationship',
        //   relationTo: 'sub-menu',
        //   hasMany: true,
        //   label: 'Sub Menus',
        //   admin: {
        //     condition: (_, siblingData) => {
        //       return !!siblingData?.menu
        //     },
        //   },
        //   filterOptions: async (options) => {
        //     const siblingData = options?.siblingData as { menu?: string } | undefined

        //     if (!siblingData?.menu) return false

        //     const localPayload = await getPayload({ config })

        //     const result = await localPayload.find({
        //       collection: 'sub-menu',
        //       where: {
        //         menugroup: { equals: siblingData.menu },
        //         status: { equals: true },
        //         disabled: { equals: false },
        //       },
        //       depth: 0,
        //     })

        //     const submenuIDs = result.docs.map((doc) => doc.id)

        //     return {
        //       id: { in: submenuIDs },
        //     }
        //   },
        // },
      ],
    },
    {
      type: 'group',
      name: 'join',
      label: 'Join Icon Settings',
      fields: [
        {
          name: 'joinicon',
          type: 'text',
          label: 'Enter Text for Join Icon',
          required: true,
          admin: {
            description: 'Enter The URL You Want to see inside Join Button.',
          },
        },
        {
          name: 'joiniconurl',
          type: 'text',
          label: 'Enter the Redirect Url for Join Icon',
          required: true,
          admin: {
            description: 'Enter the URL for the Join Button, if it should link to a specific page.',
          },
          defaultValue: '/join',
          validate: (
            value: string | string[] | undefined | null,
            { data }: { data?: any },
          ): string | true => {
            if (typeof value !== 'string') return 'URL must be a string'
            if (!value?.startsWith('/'))
              return 'Internal URLs must start with a forward slash, e.g., /about-us'
            return true
          },
        },
      ],
    },
    {
      type: 'group',
      name: 'Search',
      label: 'Search Icon Settings',
      fields: [
        {
          name: 'searchicon',
          type: 'upload',
          relationTo: 'media',
          label: 'Search Icon',
          required: true,
          admin: {
            description: 'Upload the Search Icon for the website.',
          },
        },
      ],
    },
    {
      type: 'group',
      name: 'cart',
      fields: [
        {
          name: 'carticon',
          type: 'upload',
          relationTo: 'media',
          label: 'Cart Icon',
          required: true,
          admin: {
            description: 'Upload the Cart Icon for the website.',
          },
        },
        {
          name: 'carturl',
          type: 'text',
          label: 'Cart Icon URL',
          admin: {
            description: 'Enter the URL for the Cart Icon, if it should link to a specific page.',
          },
          defaultValue: '/cart',
          validate: (value: string | string[] | null | undefined, { data }: { data?: any }) => {
            if (typeof value !== 'string') {
              return 'URL must be a string'
            }
            if (!value?.startsWith('/')) {
              return 'Internal URLs must start with a forward slash, e.g., /about-us'
            }
            return true
          },
        },
      ],
    },
    {
      name: 'footerNavigationMenus',
      type: 'array',
      label: 'Footer Navigation Menus',
      fields: [
        {
          name: 'footermenu',
          type: 'relationship',
          relationTo: 'menu',
          required: true,
          label: 'Footer Menu',
          filterOptions: async () => {
            const localPayload = await getPayload({ config })
            const footerGroups = await localPayload.find({
              collection: 'menu-group',
              where: {
                menuType: { equals: 'FOOTER' },
                status: { equals: true },
                disabled: { equals: false },
              },
              depth: 0,
            })

            const footerGroupIDs = footerGroups.docs.map((group) => group.id)

            return {
              menuType: { in: footerGroupIDs },
              status: { equals: true },
              disabled: { equals: false },
            }
          },
        },
        {
          name: 'footerSubMenus',
          type: 'relationship',
          relationTo: 'sub-menu',
          hasMany: true,
          label: 'Footer Sub Menus',
          admin: {
            condition: (_, siblingData) => {
              return !!siblingData?.footermenu
            },
          },
          filterOptions: async (options) => {
            const siblingData = options?.siblingData as { footermenu?: string } | undefined

            if (!siblingData?.footermenu) return false

            const localPayload = await getPayload({ config })

            const result = await localPayload.find({
              collection: 'sub-menu',
              where: {
                menu: { equals: siblingData.footermenu },
                status: { equals: true },
                disabled: { equals: false },
              },
              depth: 0,
            })
            const submenuIDs = result.docs.map((doc) => doc.id)
            return {
              id: { in: submenuIDs },
            }
          },
        },
      ],
    },
    {
      name: 'socialMedia',
      type: 'relationship',
      label: 'Social Media Accounts',
      relationTo: 'social-media',
      admin: {
        description: 'Select the social media accounts to display in the footer.',
      },
      hasMany: true,
      filterOptions: () => {
        return {
          status: { equals: true },
          disabled: { equals: false },
        }
      },
    },
    {
      type: 'array',
      name: 'QuickActions',
      label: 'Quick Actions',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Quick Action Image',
          required: true,
          admin: {
            description: 'Upload the image for the quick action section.',
          },
        },
        {
          name: 'message',
          type: 'text',
          label: 'Quick Action Message',
          admin: {
            description: 'Enter the message for the quick action.',
          },
        },
        {
          name: 'logourl',
          type: 'text',
          label: 'Logo URL',
          admin: {
            description: 'Enter the URL for the logo, if it should link to a specific page.',
          },
          validate: (value: string | string[] | null | undefined, { data }: { data?: any }) => {
            const isValid = typeof value === 'string' && /^https:\/\/.+/.test(value)
            if (!isValid) {
              return 'External URLs must start with https://'
            }
            return true
          },
        },
      ],
    },
    {
      type: 'richText',
      name: 'copyright',
      label: 'Copyright Text',
      editor: lexicalEditor({
        features: () => [BoldFeature(), FixedToolbarFeature()],
      }),
      admin: {
        description: 'Enter the copyright text for the website.',
      },
    },
    {
      type: 'checkbox',
      name: 'published',
      label: 'Is Published?',
      defaultValue: false,
      admin: {
        description: 'Toggle to publish or unpublish the sections.',
      },
    },
  ],
}
