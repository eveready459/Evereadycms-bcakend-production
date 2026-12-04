import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const InTheNews: CollectionConfig = {
  slug: 'inTheNews',
  admin: {
    defaultColumns: ['details.year', 'status', 'id'],
    group: 'News Sub Sections',
  },
  access: {
    create: Createpermission({ collection: 'inTheNews' }),
    read: Readpermission({ collection: 'inTheNews' }),
    update: Updatepermission({ collection: 'inTheNews' }),
    delete: Deletepermission({ collection: 'inTheNews' }),
  },
  endpoints: [
    {
      path: '/find',
      method: 'get',
      handler: async (req) => {
        try {
          const payload = await getPayload({ config })
          const { search, year } = req.query

          // if (!year) {
          //   return Response.json({
          //     message: 'Year is required.',
          //     status: false,
          //   })
          // }

          if (!search) {
            return Response.json({
              message: 'Search keyword is required.',
              status: false,
            })
          }

          // Step 1: Find document for that year
          const yearDoc = await payload.find({
            collection: 'inTheNews',
            where: {
              status: { equals: 'ACTIVE' },
              // 'details.year': { equals: Number(year) },
            },
            sort: '-details.year',
            depth: 2,
          })

          if (!yearDoc?.docs?.length) {
            return Response.json({
              message: `No records found for year ${year}.`,
              status: false,
            })
          }
          // const doc = yearDoc.docs[0]

          // // Step 2: Safely filter inside details.points[]
          // const points = doc?.details?.points ?? []

          const keyword = search.toString().toLowerCase()

          // const filteredPoints = points.filter((p: any) => {
          //   const heading = p.heading?.toLowerCase() || ''

          //   return heading.includes(keyword)
          // })

          const sortedDoc = yearDoc.docs.map((p: any) => {
            const keywordLower = keyword.toLowerCase()

            const filteredPoints =
              p?.details?.points?.filter((point: any) => {
                const pointHeading = point?.heading?.toLowerCase() || ''
                return pointHeading.includes(keywordLower)
              }) || []

            return {
              ...p,
              details: {
                ...p.details,
                points: filteredPoints, // [] if no match
              },
            }
          })

          // return Response.json({
          //   data: {
          //     ...doc,
          //     details: {
          //       ...(doc.details || {}),
          //       points: filteredPoints,
          //     },
          //   },
          //   status: true,
          // })

          return Response.json({
            data: sortedDoc,
            status: true,
          })
        } catch (err) {
          return Response.json({
            message: 'Failed To Find News Related To Following Keyword',
            status: false,
          })
        }
      },
    },
  ],
  fields: [
    {
      type: 'group',
      label: 'In The News Section Details',
      name: 'details',
      fields: [
        {
          type: 'number',
          name: 'year',
          label: `Enter Year`,
          unique: true,
          validate: (value: any) => {
            const currentYear = new Date().getFullYear()
            if (!value) return 'This field is required'
            if (value > currentYear) return `Year must be less than ${currentYear}`
            return true
          },
        },
        {
          type: 'array',
          name: 'points',
          label: 'Enter Different News Upload In a Particular Year.',
          fields: [
            {
              type: 'date',
              name: 'date',
              label: 'Enter Date Of Publishion',
              admin: {
                date: {
                  maxDate: new Date(),
                  displayFormat: 'd MMM yyyy',
                },
              },
            },
            {
              type: 'text',
              name: 'heading',
              label: 'Enter News Heading.',
            },
            {
              type: 'array',
              name: 'groupData',
              label: 'Upload Data',
              fields: [
                {
                  type: 'text',
                  name: 'publication',
                  label: 'Enter Publication Details',
                },
                {
                  type: 'select',
                  name: 'type',
                  label: 'Select Media Type',
                  options: [
                    {
                      label: 'Image',
                      value: 'image',
                    },
                    {
                      label: 'Video',
                      value: 'video',
                    },
                  ],
                },
                {
                  type: 'upload',
                  relationTo: 'media',
                  name: 'image',
                  label: 'Upload Thumbnail OR Image',
                },
                {
                  type: 'text',
                  name: 'url',
                  label: 'Enter Video URL',
                },
              ],
            },
          ],
        },
      ],
    },

    // Check Active Status
    {
      label: 'Status',
      name: 'status',
      type: 'text',
      defaultValue: 'ACTIVE',
      admin: {
        hidden: true,
      },
    },

    // Status Toggle
    {
      type: 'ui',
      name: 'IsActiveUI',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/StatusToggle/News/InTheNewsActiveButton.tsx',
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