import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const SocialMedia: CollectionConfig = {
  slug: 'social-media',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'icon', 'link', 'status'],
    group: 'Social Media',
  },
  access: {
    create: Createpermission({ collection: 'social-media' }),
    read: Readpermission({ collection: 'social-media' }),
    update: Updatepermission({ collection: 'social-media' }),
    delete: Deletepermission({ collection: 'social-media' }),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Title',
      admin: {
        placeholder: 'Enter social media type like Facebook, Twitter, Instagram',
      },
      required: true,
    },
    {
      name: 'link',
      type: 'text',
      label: 'URL',
      admin: {
        placeholder: 'Enter URL for the menu item',
      },
      validate: (value: string | string[] | null | undefined, { data }: { data?: any }) => {
        if (typeof value !== 'string') {
          return 'URL must be a string'
        }
        const isValid = /^https:\/\/.+/.test(value)
        if (!isValid) {
          return 'External URLs must start with https://'
        }
        return true
      },
    },
    {
      name: 'icon',
      type: 'upload',
      relationTo: 'iconMedia',
      label: 'Icon',
      required: true,
      // validate: async (value: unknown, { req }: { req: any }): Promise<true | string> => {
      //   const payload = req.payload
      //   if (!value || (Array.isArray(value) && value.length === 0)) return 'Image is required'

      //   // Support both single and multiple uploads
      //   const ids = Array.isArray(value) ? value : [value]
      //   for (const id of ids) {
      //     if (!id) return 'Image is required'
      //     const media = await payload.findByID({
      //       collection: 'media',
      //       id,
      //     })

      //     const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
      //     const maxSize = 2 * 1024 * 1024 // 2MB

      //     if (!allowedTypes.includes(media.mimeType)) {
      //       return 'Only PNG, JPEG, WEBP & SVG images are allowed'
      //     }

      //     if (media.filesize > maxSize) {
      //       return 'Image size must be less than 2MB'
      //     }

      //     const height = media?.height
      //     const width = media?.width
      //     // Check Height
      //     if (
      //       height >= (process.env.ICON_HEIGHT_MIN || 16) &&
      //       height <= (process.env.ICON_HEIGHT_MAX || 256)
      //     ) {
      //       return 'Image Height must be between 16-256px'
      //     }
      //     // Check Width
      //     if (
      //       width >= (process.env.ICON_WIDTH_MIN || 16) &&
      //       width <= (process.env.ICON_WIDTH_MAX || 256)
      //     ) {
      //       return 'Image Width must be between 16-256px'
      //     }
      //   }

      //   return true
      // },
    },
    {
      name: 'status',
      type: 'text',
      label: 'Status',
      defaultValue: 'ACTIVE',
      admin: {
        hidden: true,
      },
    },
    {
      type: 'ui',
      name: 'socialmediastatus',
      label: 'Social Media Status',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/StatusToggle/SocialMediaActiveButton.tsx',
        },
      },
    },
  ],
}
