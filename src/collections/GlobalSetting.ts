import { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const GlobalSetting: CollectionConfig = {
  slug: 'global-settings',
  admin: {
    useAsTitle: 'published',
    defaultColumns: ['published', 'id', 'logo'],
    group: 'Header & Footer',
  },
  access: {
    create: Createpermission({ collection: 'global-settings' }),
    read: Readpermission({ collection: 'global-settings' }),
    update: Updatepermission({ collection: 'global-settings' }),
    delete: Deletepermission({ collection: 'global-settings' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async (req) => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'global-settings',
          depth: 2,
          limit: 1,
          where: { published: { equals: 'published' } },
        })
        return Response.json({
          data: documents.docs[0],
        })
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ req, data, operation }) => {
        const payload = req.payload

        // Check how many documents exist
        const allDocs = await payload.find({
          collection: 'global-settings',
          limit: 1,
        })

        // If this is the first document ever, set it to published
        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        // If user is trying to publish this document
        if (data.published === 'published') {
          // Find all documents that are currently published
          const existingPublished = await payload.find({
            collection: 'global-settings',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          // Unpublish all other documents except the current one
          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'global-settings',
                id: doc.id,
                data: { published: 'draft' },
              })
            }
          }
        } else {
          // If user did not explicitly set `published`, default it to draft
          data.published = data.published || 'draft'
        }

        return data
      },
    ],
  },
  fields: [
    {
      type: 'group',
      name: 'logo',
      label: ' Company Logo Settings',
      required: true,
      admin: {
        description: 'Settings for the company logo displayed on the website.',
      },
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
      required: true,
      fields: [
        {
          name: 'companyfavicon',
          type: 'upload',
          relationTo: 'iconMedia',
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
      required: true,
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
                status: { equals: 'ACTIVE' },
              },
              depth: 0,
            })

            const headerGroupIDs = headerGroups.docs.map((group) => group.id)

            return {
              menuType: { in: headerGroupIDs },
              status: { equals: 'ACTIVE' },
            }
          },
        },
        {
          name: 'headerSubMenuGroup',
          type: 'array',
          label: 'Select Header Sub Menu Groups',
          fields: [
            {
              name: 'headersubmenus',
              type: 'relationship',
              relationTo: 'sub-menu',
              hasMany: true,
              label: 'Sub Menus',
              filterOptions: async () => {
                try {
                  const localPayload = await getPayload({ config })

                  const headerGroup = await localPayload.find({
                    collection: 'menu-group',
                    where: {
                      menuType: { equals: 'HEADER' }, // Fixed: using menuType instead of title
                      status: { equals: 'ACTIVE' },
                    },
                    depth: 0,
                    limit: 1,
                  })

                  if (headerGroup.docs.length === 0) {
                    return { id: { exists: false } }
                  }

                  const headerGroupID = headerGroup.docs[0].id

                  const subMenus = await localPayload.find({
                    collection: 'sub-menu',
                    where: {
                      status: { equals: 'ACTIVE' },
                      menugroup: { equals: headerGroupID }, // Fixed: proper field name for relationship
                    },
                    depth: 0,
                    limit: 1000, // Use reasonable limit instead of 0
                  })

                  const submenuIDs = subMenus.docs.map((doc) => doc.id)

                  if (submenuIDs.length === 0) {
                    return { id: { exists: false } }
                  }

                  return {
                    id: { in: submenuIDs },
                  }
                } catch (error) {
                  console.error('Error filtering sub-menus:', error)
                  return { id: { exists: false } }
                }
              },
            },
          ],
        },
      ],
    },
    {
      type: 'group',
      name: 'join',
      label: 'Join Icon Settings',
      required: true,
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
          required: true,
          label: 'Target Section ID',
          admin: {
            description: 'Enter the section ID to which the button should scroll on click.',
          },
        },
      ],
    },
    {
      type: 'group',
      name: 'Search',
      label: 'Search Icon Settings',
      required: true,
      fields: [
        {
          name: 'searchicon',
          type: 'upload',
          relationTo: 'iconMedia',
          label: 'Search Icon',
          required: true,
          admin: {
            description: 'Upload the Search Icon for the website.',
          },
        },
      ],
    },
    {
      name: 'footerNavigationMenus',
      type: 'array',
      label: 'Footer Navigation Menus',
      required: true,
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
                status: { equals: 'ACTIVE' },
              },
              depth: 0,
            })

            const footerGroupIDs = footerGroups.docs.map((group) => group.id)

            return {
              menuType: { in: footerGroupIDs },
              status: { equals: 'ACTIVE' },
            }
          },
        },
        {
          name: 'footerSubMenus',
          type: 'relationship',
          relationTo: 'sub-menu',
          required: true,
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
      ],
    },
    {
      name: 'socialMedia',
      type: 'relationship',
      relationTo: 'social-media',
      label: 'Social Media Accounts',
      admin: {
        description: 'Select the social media accounts to display in the footer.',
        appearance: 'drawer',
      },
      hasMany: true,
      required: true,
      filterOptions: () => {
        return {
          status: { equals: 'ACTIVE' },
        }
      },
    },
    // Quick Actions
    // {
    //   type: 'array',
    //   name: 'QuickActions',
    //   label: 'Quick Actions',
    //   required: true,
    //   fields: [
    //     {
    //       name: 'image',
    //       type: 'upload',
    //       relationTo: 'iconMedia',
    //       label: 'Quick Action Image',
    //       required: true,
    //       admin: {
    //         description: 'Upload the image for the quick action section.',
    //       },
    //     },
    //     {
    //       name: 'message',
    //       type: 'text',
    //       label: 'Quick Action Message',
    //       required: true,
    //       admin: {
    //         description: 'Enter the message for the quick action.',
    //       },
    //     },
    //     {
    //       name: 'logourl',
    //       type: 'text',
    //       label: 'Logo URL',
    //       required: true,
    //       admin: {
    //         description: 'Enter the URL for the logo, if it should link to a specific page.',
    //       },
    //       validate: (value: string | string[] | null | undefined, { data }: { data?: any }) => {
    //         const isValid = typeof value === 'string' && /^https:\/\/.+/.test(value)
    //         if (!isValid) {
    //           return 'External URLs must start with https://'
    //         }
    //         return true
    //       },
    //     },
    //   ],
    // },

    // Quick Action Changes

    {
      type: 'group',
      name: 'QuickAction',
      label: 'Enter Content For Quick Action Section',
      required: true,
      fields: [
        // Watch Us Section
        {
          name: 'watch_us_image',
          type: 'upload',
          relationTo: 'iconMedia',
          label: 'Watch Us in Action Icon',
          // required: true,
          admin: {
            description: 'Upload the image for Watch Us in Quick Action Icon',
          },
        },
        {
          name: 'watch_us_message',
          type: 'text',
          label: 'Watch Us in Action Message',
          // required: true,
          admin: {
            description: 'Enter the message for the Watch Us in Quick Action Section.',
          },
        },
        {
          name: 'watch_us_url',
          type: 'text',
          label: 'Enter Redirection URL',
          // required: true,
          admin: {
            description: 'Enter the URL for the Redirection, if it should link to a specific page.',
          },
        },

        //  Buy Online Section

        {
          name: 'buy_online_image',
          type: 'upload',
          relationTo: 'iconMedia',
          label: 'Buy Online Action Icon',
          // required: true,
          admin: {
            description: 'Upload the image for Buy Online Quick Action Icon',
          },
        },
        {
          name: 'buy_online_message',
          type: 'text',
          label: 'Buy Online Action Message',
          // required: true,
          admin: {
            description: 'Enter the message for the Buy Online Quick Action Section.',
          },
        },
      ],
    },

    // Buy Online Popup
    {
      type: 'group',
      name: 'buylinks',
      label: 'Enter Content For Buy Online Links',
      fields: [
        {
          name: 'heading',
          label: 'Enter Heading',
          type: 'text',
        },
        {
          name: 'subHeading',
          label: 'Enter Sub Heading',
          type: 'text',
        },
        {
          type: 'array',
          name: 'ecommercelinks',
          label: 'Enter Ecommerce Links',
          fields: [
            {
              type: 'upload',
              relationTo: 'iconMedia',
              label: 'Upload Ecommerce Media',
              name: 'icon',
            },
            {
              type: 'text',
              name: 'url',
              label: 'Enter Redirection Url',
            },
            {
              type: 'text',
              label: 'Enter Hower Text',
              name: 'text',
            },
          ],
        },
      ],
    },

    {
      type: 'text',
      name: 'newsletter',
      label: 'Enter Content For Newsletter',
      required: true,
    },
    {
      type: 'richText',
      name: 'copyright',
      label: 'Copyright Text',
      editor: lexicalEditor({
        features: () => [BoldFeature(), FixedToolbarFeature()],
      }),
      required: true,
      admin: {
        description: 'Enter the copyright text for the website.',
      },
    },
    {
      type: 'select',
      name: 'published',
      label: 'Publication Status',
      options: [
        {
          label: 'Draft',
          value: 'draft',
        },
        {
          label: 'Published',
          value: 'published',
        },
      ],
      defaultValue: 'draft',
      admin: {
        hidden: true,
        description:
          'Select the publication status of this global setting. Only one global setting can be published at a time.',
      },
    },
    {
      type: 'ui',
      name: 'publish',
      label: 'Publication Status',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/Publish/GlobalPublishButton.tsx',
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
