import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

 
export const Features: CollectionConfig = {
  slug: 'features',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['mediafile', 'title', 'description', 'status'],
  },
   access: {
    create: Createpermission({ collection: 'features' }),
    read: Readpermission({ collection: 'features' }),
    update: Updatepermission({ collection: 'features' }),
    delete: Deletepermission({ collection: 'features' }),
  },
  fields: [
    {
      label: 'Enter Title',
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      label: 'Enter Description',
      name: 'description',
      type: 'richText',
      editor: lexicalEditor({
        features: () => [BoldFeature(), FixedToolbarFeature()],
      }),
      required: true,
    },
    {
      type: 'upload',
      relationTo: 'iconMedia',
      label: 'Upload Image',
      name: 'mediafile',
      required: true,
      admin: {
        description: 'Only PNG or JPEG images under 2MB are allowed.',
      },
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
      label: 'Status',
      name: 'status',
      type: 'text',
      defaultValue: 'ACTIVE',
      admin: {
        hidden: true,
      },
    },
    {
      type: 'ui',
      name: 'IsActiveUI',
      label: 'Active Status',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/StatusToggle/FeaturesActiveButton.tsx',
        },
      },
    },
  ],
}
