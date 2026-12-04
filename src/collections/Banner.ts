import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const Banner: CollectionConfig = {
  slug: 'banner',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'mediafile', 'status'],
  },
  access: {
    create: Createpermission({ collection: 'banner' }),
    read: Readpermission({ collection: 'banner' }),
    update: Updatepermission({ collection: 'banner' }),
    delete: Deletepermission({ collection: 'banner' }),
  },
  fields: [
    {
      type: 'upload',
      relationTo: 'bannerMedia',
      label: 'Upload Image/Video',
      name: 'mediafile',
      required: true,
      // validate: async (value: unknown, { req }: { req: any }): Promise<true | string> => {
      //   const payload = req.payload
      //   if (!value || (Array.isArray(value) && value.length === 0)) return 'Image/Video is required'

      //   // Support both single and multiple uploads
      //   const ids = Array.isArray(value) ? value : [value]
      //   for (const id of ids) {
      //     if (!id) return 'Image/Video is required'
      //     const media = await payload.findByID({
      //       collection: 'media',
      //       id,
      //     })
      //     const mediatype = media?.mimeType.split('/')[0]
      //     if (mediatype === 'image') {
      //       const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']

      //       const maxSize = 2 * 1024 * 1024 // 2MB

      //       if (!allowedTypes.includes(media?.mimeType)) {
      //         return 'Only PNG, JPEG, WEBP & SVG images are allowed'
      //       }

      //       if (media?.filesize > maxSize) {
      //         return 'Image size must be less than 2MB'
      //       }
      //       const height = media?.height;
      //       const width = media?.width;
      //       // Check Height
      //       if (
      //         height >= (process.env.BANNER_HEIGHT_MIN || 300) &&
      //         height <= (process.env.BANNER_HEIGHT_MAX || 500)
      //       ) {
      //         return 'Image Height must be between 300-500px'
      //       }
      //       // Check Width
      //       if (
      //         width >= (process.env.BANNER_WIDTH_MIN || 1200) &&
      //         width <= (process.env.BANNER_WIDTH_MAX || 1600)
      //       ) {
      //         return 'Image Width must be between 1200-1600px'
      //       }
      //     } else if (mediatype === 'video') {
      //       const allowedTypes = ['video/mp4']

      //       const maxSize = 2 * 1024 * 1024 // 2MB

      //       if (!allowedTypes.includes(media.mimeType)) {
      //         return 'Only MP4 Videos are allowed'
      //       }

      //       if (media.filesize > maxSize) {
      //         return 'Video size must be less than 10MB'
      //       }
      //     }
      //   }
      //   return true
      // },
    },
    {
      label: 'Enter Title',
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      label: 'Enter Description',
      name: 'description',
      type: 'text',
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
          Field: 'src/collections/Buttons/StatusToggle/BannerActiveButton.tsx',
        },
      },
    },
  ],
}
