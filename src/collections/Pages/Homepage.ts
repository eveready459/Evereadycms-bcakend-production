import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const HomePages: CollectionConfig = {
  slug: 'homePage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'homePage' }),
    read: Readpermission({ collection: 'homePage' }),
    update: Updatepermission({ collection: 'homePage' }),
    delete: Deletepermission({ collection: 'homePage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'homePage',
          depth: 9,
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

        const allDocs = await payload.find({
          collection: 'homePage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'homePage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'homePage',
                id: doc.id,
                data: { published: 'draft' },
              })
            }
          }
        } else {
          data.published = data.published || 'draft'
        }

        return data
      },
    ],
  },
  fields: [
    // HomePage Banner
    {
      label: 'Banner Details',
      name: 'bannerDetails',
      type: 'array',
      // required: true,
      fields: [
        {
          type: 'relationship',
          name: 'desktop',
          label: 'Desktop Banner Image or Video',
          relationTo: 'banner',
          // required: true,
          admin: {
            appearance: 'drawer',
          },
          filterOptions: () => ({
            status: { equals: 'ACTIVE' },
          }),
        },
        {
          type: 'relationship',
          name: 'mobile',
          label: 'Mobile Banner Image or Video',
          relationTo: 'banner',
          // required: true,
          admin: {
            appearance: 'drawer',
          },
          filterOptions: () => ({
            status: { equals: 'ACTIVE' },
          }),
        },
      ],
    },

    // Feature Media Gallery
    {
      type: 'array',
      label: 'Feature Media Gallery',
      name: 'featureMediaGallery',
      // required: true,
      fields: [
        {
          type: 'relationship',
          relationTo: 'features',
          name: 'mediaFile',
          label: 'Feature Media File',
          // required: true,
          filterOptions: () => ({
            status: { equals: 'ACTIVE' },
          }),
        },
      ],
    },

    // Business Verticals Section Need Link Validation
    {
      type: 'group',
      label: 'Business Verticals Section',
      name: 'businessVerticalsSection',
      fields: [
        {
          label: 'Section Title Line 1',
          name: 'sectionTitleLine1',
          type: 'text',
          //required: true,
        },
        {
          label: 'Section Title Line 2',
          name: 'sectionTitleLine2',
          type: 'text',
        },
        {
          type: 'array',
          label: 'Media Cards',
          name: 'mediaItems',
          //required: true,
          fields: [
            {
              label: 'Media Card Title Line 1',
              name: 'itemTitleLine1',
              type: 'text',
              //required: true,
            },
            {
              label: 'Media Card Title Line 2',
              name: 'itemTitleLine2',
              type: 'text',
            },
            {
              label: 'Media Card Description',
              name: 'itemDescription',
              type: 'richText',
              editor: lexicalEditor({
                features: () => [BoldFeature(), FixedToolbarFeature()],
              }),
              //required: true,
            },
            {
              label: 'Is Button 1 an Internal Link?',
              type: 'checkbox',
              name: 'isButton1Internal',
              defaultValue: false,
              //required: true,
            },
            {
              label: 'Button 1 Label',
              name: 'button1Label',
              type: 'text',
              //required: true,
            },
            {
              label: 'Button 1 URL',
              name: 'button1Url',
              type: 'text',
              //required: true,
              validate: (
                value: string | string[] | null | undefined,
                { siblingData }: { siblingData?: any },
              ): string | true => {
                const isInternal = siblingData?.isButton1Internal
                const link = siblingData?.button1Url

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
              label: 'Is Button 2 an Internal Link?',
              type: 'checkbox',
              name: 'isButton2Internal',
              defaultValue: true,
              //required: true,
            },
            {
              label: 'Button 2 Label',
              name: 'button2Label',
              type: 'text',
              //required: true,
            },
            {
              label: 'Button 2 URL',
              name: 'button2Url',
              type: 'text',
              //required: true,
              validate: (
                value: string | string[] | null | undefined,
                { siblingData }: { siblingData?: any },
              ): string | true => {
                const isInternal = siblingData?.isButton2Internal
                const link = siblingData?.button2Url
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
              label: 'Background Image',
              name: 'backgroundImage',
              type: 'upload',
              relationTo: 'bannerMedia',
              //required: true,
              filterOptions: {
                mimeType: { contains: 'image' },
              },
              // validate: async (value: unknown, { req }: { req: any }): Promise<true | string> => {
              //   const payload = req.payload
              //   if (!value || (Array.isArray(value) && value.length === 0))
              //     return 'Image is required'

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
              //   }
              //   return true
              // },
            },
            {
              label: 'Mobile Background Image',
              name: 'mobileBackgroundImage',
              type: 'upload',
              relationTo: 'bannerMedia',
              //required: true,
              filterOptions: {
                mimeType: { contains: 'image' },
              },
              // validate: async (value: unknown, { req }: { req: any }): Promise<true | string> => {
              //   const payload = req.payload
              //   if (!value || (Array.isArray(value) && value.length === 0))
              //     return 'Image is required'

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
              //   }
              //   return true
              // },
            },
            {
              label: 'Product Image',
              name: 'productImage',
              type: 'upload',
              relationTo: 'productsMedia',
              //required: true,
              filterOptions: {
                mimeType: { contains: 'image' },
              },
              // validate: async (value: unknown, { req }: { req: any }): Promise<true | string> => {
              //   const payload = req.payload
              //   if (!value || (Array.isArray(value) && value.length === 0))
              //     return 'Image is required'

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
              //   }

              //   return true
              // },
            },
            {
              label: 'Product Name',
              name: 'productName',
              type: 'text',
              //required: true,
            },
          ],
        },
      ],
    },

    // Legacy & LeaderShip
    // {
    //   type: 'group',
    //   label: 'Our Legacy',
    //   name: 'legacy',
    //   //required: true,
    //   fields: [
    //     {
    //       type: 'text',
    //       label: 'Our Legacy Heading 1',
    //       name: 'legacyHeading1',
    //       //required: true,
    //     },
    //     {
    //       type: 'text',
    //       label: 'Our Legacy Heading 2',
    //       name: 'legacyHeading2',
    //     },
    //     {
    //       type: 'array',
    //       name: 'legacyCards',
    //       label: 'Highlight Cards',
    //       //required: true,
    //       fields: [
    //         {
    //           type: 'text',
    //           label: 'Card Title',
    //           name: 'cardTitle',
    //           //required: true,
    //         },
    //         {
    //           type: 'text',
    //           label: 'Card Description',
    //           name: 'cardDescription',
    //           //required: true,
    //         },
    //         {
    //           type: 'upload',
    //           relationTo: 'bannerMedia',
    //           label: 'Card Image/video',
    //           name: 'cardmedia',
    //           //required: true,
    //           // validate: async (value: unknown, { req }: { req: any }): Promise<true | string> => {
    //           //   const payload = req.payload
    //           //   if (!value || (Array.isArray(value) && value.length === 0))
    //           //     return 'Image/Video is required'

    //           //   // Support both single and multiple uploads
    //           //   const ids = Array.isArray(value) ? value : [value]
    //           //   for (const id of ids) {
    //           //     if (!id) return 'Image/Video is required'
    //           //     const media = await payload.findByID({
    //           //       collection: 'media',
    //           //       id,
    //           //     })
    //           //     const mediatype = media.mimeType.split('/')[0]
    //           //     if (mediatype === 'image') {
    //           //       const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']

    //           //       const maxSize = 2 * 1024 * 1024 // 2MB

    //           //       if (!allowedTypes.includes(media.mimeType)) {
    //           //         return 'Only PNG, JPEG, WEBP & SVG images are allowed'
    //           //       }

    //           //       if (media.filesize > maxSize) {
    //           //         return 'Image size must be less than 2MB'
    //           //       }
    //           //     } else if (mediatype === 'video') {
    //           //       const allowedTypes = ['video/mp4']

    //           //       const maxSize = 10 * 1024 * 1024 // 2MB

    //           //       if (!allowedTypes.includes(media.mimeType)) {
    //           //         return 'Only MP4 Videos are allowed'
    //           //       }

    //           //       if (media.filesize > maxSize) {
    //           //         return 'Video size must be less than 10MB'
    //           //       }
    //           //     }
    //           //   }
    //           //   return true
    //           // },
    //         },
    //         {
    //           type: 'select',
    //           label: 'Select Media Placement',
    //           name: 'position',
    //           //required: true,
    //           options: [
    //             {
    //               label: 'Right',
    //               value: 'right',
    //             },
    //             {
    //               label: 'Left',
    //               value: 'left',
    //             },
    //           ],
    //         },
    //         {
    //           type: 'group',
    //           label: 'Call to Action Buttons',
    //           name: 'ctaButtons',
    //           //required: true,
    //           fields: [
    //             {
    //               type: 'checkbox',
    //               label: 'Is Internal Link?',
    //               name: 'isInternalLink',
    //               defaultValue: false,
    //               //required: true,
    //             },
    //             {
    //               type: 'text',
    //               label: 'Button Text',
    //               name: 'buttonText',
    //               //required: true,
    //             },
    //             {
    //               type: 'text',
    //               label: 'Button Link URL',
    //               name: 'buttonUrl',
    //               //required: true,
    //               validate: (
    //                 value: string | string[] | null | undefined,
    //                 { siblingData }: { siblingData?: any },
    //               ): string | true => {
    //                 const isInternal = siblingData?.isInternalLink
    //                 const link = siblingData?.buttonUrl

    //                 if (isInternal) {
    //                   if (typeof link !== 'string' || !link.startsWith('/')) {
    //                     return 'Internal links must start with a forward slash (e.g., /about-us)'
    //                   }
    //                 } else {
    //                   const isValid = typeof link === 'string' && /^https:\/\/.+/.test(link)
    //                   if (!isValid) {
    //                     return 'External URLs must start with https://'
    //                   }
    //                 }
    //                 return true
    //               },
    //             },
    //           ],
    //         },
    //       ],
    //     },
    //   ],
    // },

    // New Leagacy Section
    {
      type: 'group',
      label: 'Legacy Section',
      name: 'legacy',
      fields: [
        {
          type: 'text',
          label: 'Enter Heading For Legacy Section',
          name: 'heading',
        },
        {
          type: 'array',
          name: 'legacyCards',
          label: 'Highlight Cards',
          fields: [
            {
              type: 'text',
              label: 'Card Description',
              name: 'description',
            },
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              label: 'Upload Image For Leagacy Cards',
              name: 'image',
            },
          ],
        },
      ],
    },

    // Investing
    {
      type: 'group',
      label: 'Investing Section',
      name: 'investing',
      //required: true,
      fields: [
        {
          type: 'text',
          name: 'investingHeadingone',
          label: 'Investing Heading One',
          //required: true,
        },
        {
          type: 'text',
          name: 'investingHeadingtwo',
          label: 'Investing Heading Two',
        },
        {
          type: 'text',
          name: 'investingDescription',
          label: 'Investing Description',
          //required: true,
        },
        {
          type: 'upload',
          name: 'investingbg',
          label: 'Investing Section Background Image',
          relationTo: 'bannerMedia',
          //required: true,
          filterOptions: {
            mimeType: { contains: 'image' },
          },
        },
        {
          type: 'upload',
          name: 'investingMobilebg',
          label: 'Investing Section Mobile Background Image',
          relationTo: 'bannerMedia',
          //required: true,
          filterOptions: {
            mimeType: { contains: 'image' },
          },
        },
        {
          type: 'array',
          label: 'Investing Buttons',
          name: 'investingbuttons',
          fields: [
            {
              type: 'checkbox',
              label: 'Is Internal Link?',
              name: 'isInternalLink',
              defaultValue: false,
              //required: true,
            },
            {
              type: 'text',
              label: 'Button Text',
              name: 'buttonText',
              //required: true,
            },
            {
              type: 'text',
              label: 'Button Link URL',
              name: 'buttonUrl',
              //required: true,
              validate: (
                value: string | string[] | null | undefined,
                { siblingData }: { siblingData?: any },
              ): string | true => {
                const isInternal = siblingData?.isInternalLink
                const link = siblingData?.buttonUrl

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

    // Social Section
    {
      type: 'group',
      label: 'Social Section',
      name: 'social',
      //required: true,
      fields: [
        {
          type: 'text',
          label: 'Heading Title1',
          name: 'title1',
          //required: true,
        },
        {
          type: 'text',
          label: 'Heading Title2',
          name: 'title2',
          //required: true,
        },
        {
          type: 'array',
          name: 'socialworld',
          label: 'Featured Social Messages',
          //required: true,
          fields: [
            {
              type: 'upload',
              relationTo: 'media',
              name: 'img',
              label: 'Select Image',
              //required: true,
              filterOptions: {
                mimeType: { contains: 'image' },
              },
              // validate: async (value: unknown, { req }: { req: any }): Promise<true | string> => {
              //   const payload = req.payload
              //   if (!value || (Array.isArray(value) && value.length === 0))
              //     return 'Image/Video is required'

              //   // Support both single and multiple uploads
              //   const ids = Array.isArray(value) ? value : [value]
              //   for (const id of ids) {
              //     if (!id) return 'Image/Video is required'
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
              //   }
              //   return true
              // },
            },
            {
              type: 'relationship',
              relationTo: 'social-media',
              name: 'socialmedia',
              label: 'Select Social Media Icon',
              //required: true,
              admin: {
                appearance: 'drawer',
              },
              filterOptions: () => ({
                status: { equals: 'ACTIVE' },
              }),
            },
            {
              type: 'upload',
              relationTo: 'media',
              name: 'bgmedia',
              label: 'Select Background Video',
              //required: true,
              filterOptions: {
                mimeType: { contains: 'video' },
              },
              // validate: async (value: unknown, { req }: { req: any }): Promise<true | string> => {
              //   const payload = req.payload
              //   if (!value || (Array.isArray(value) && value.length === 0))
              //     return 'Image/Video is required'

              //   // Support both single and multiple uploads
              //   const ids = Array.isArray(value) ? value : [value]
              //   for (const id of ids) {
              //     if (!id) return 'Image/Video is required'
              //     const media = await payload.findByID({
              //       collection: 'media',
              //       id,
              //     })
              //     const allowedTypes = ['video/mp4']

              //     const maxSize = 10 * 1024 * 1024 // 2MB

              //     if (!allowedTypes.includes(media.mimeType)) {
              //       return 'Only MP4 Videos are allowed'
              //     }

              //     if (media.filesize > maxSize) {
              //       return 'Video size must be less than 10MB'
              //     }
              //   }
              //   return true
              // },
            },
          ],
        },
      ],
    },

    // New Launches Section
    {
      type: 'relationship',
      label: 'New Launches Section',
      name: 'newLaunches',
      required: true,
      relationTo: 'newLaunches',
      maxDepth: 9,
      filterOptions: {
        status: { equals: 'ACTIVE' },
      },
    },

    // Search Keywords
    {
      type: 'textarea',
      name: 'keywords',
      label: 'Enter Keywords For Search Keywords',
    },

    // Check Publish Status
    {
      type: 'select',
      name: 'published',
      label: 'Publication Status',
      //required: true,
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
        description: 'Only one homepage can be published at a time.',
      },
    },

    // Check Publish Status UI
    {
      type: 'ui',
      name: 'publishControl',
      label: 'Publication Control',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/Publish/HomepagePublishButton.tsx',
        },
      },
    },
    // Go Back Button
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
