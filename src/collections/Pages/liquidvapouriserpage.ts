import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const LiquidVaporiserPage: CollectionConfig = {
  slug: 'liquidVaporiserPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'liquidVaporiserPage' }),
    read: Readpermission({ collection: 'liquidVaporiserPage' }),
    update: Updatepermission({ collection: 'liquidVaporiserPage' }),
    delete: Deletepermission({ collection: 'liquidVaporiserPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async (req) => {
        const { locale, search } = req.query
        const allowedLocales = ['en', 'hi', 'ml', 'ta', 'te', 'kn', 'all'] as const

        const safeLocale = allowedLocales.includes(locale as any)
          ? (locale as (typeof allowedLocales)[number])
          : 'en'

        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'liquidVaporiserPage',
          depth: 2,
          limit: 1,
          locale: safeLocale,
          where: {
            'slug.value': { equals: search },
            published: { equals: 'published' },
          },
        })

        return Response.json({
          data: documents.docs.length > 0 ? documents.docs[0] : 'No Document Found',
          status: documents.docs.length > 0 ? true : false,
        })
      },
    },
    {
      path: '/urls',
      method: 'get',
      handler: async (req) => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'liquidVaporiserPage',
          depth: 2,
          limit: 1,
          locale: 'en',
          where: {
            published: { equals: 'published' },
          },
        })
        return Response.json({
          data: documents.docs.length > 0 ? documents.docs[0].slug : 'No Document Found',
          status: documents.docs.length > 0 ? true : false,
        })
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ req, data, operation }) => {
        const payload = req.payload

        // ✅ MULTIPLE SLUG GENERATION
        if (Array.isArray(data?.productionDetails)) {
          data.slug = data.productionDetails
            .map((item: any) => {
              const gtin = item?.gtin
              const date = item?.date
              const batch = item?.batchNumber

              if (!gtin || !date || !batch) return null

              const formattedDate = date.toString().padStart(4, '0')
              const cleanBatch = batch.toUpperCase().replace(/\s+/g, '')

              return {
                value: `${gtin}-${formattedDate}-${cleanBatch}`,
              }
            })
            .filter(Boolean) // remove invalid entries
        }

        // ---------------- EXISTING LOGIC ----------------
        const allDocs = await payload.find({
          collection: 'liquidVaporiserPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'liquidVaporiserPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'liquidVaporiserPage',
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
    // Left Section
    {
      type: 'group',
      name: 'Headings',
      label: 'Enter Page Heading Details',
      fields: [
        {
          type: 'text',
          name: 'heading',
          label: 'Enter Page Heading',
          localized: true,
        },
        {
          type: 'textarea',
          name: 'subHeading',
          label: 'Enter Page Sub Heading',
          localized: true,
        },
      ],
    },
    {
      type: 'array',
      name: 'chemicalComposition',
      label: 'Enter Chemical Composition Details',
      fields: [
        {
          type: 'text',
          label: 'Enter Content For Left Side',
          name: 'leftContent',
          localized: true,
        },
        {
          type: 'text',
          label: 'Enter Content For Right Side',
          name: 'rightContent',
          localized: true,
        },
      ],
    },
    {
      type: 'textarea',
      name: 'recommendataion',
      label: 'Enter Content For Recommendation',
      localized: true,
    },
    {
      type: 'textarea',
      name: 'directionsToUse',
      label: 'Enter Content For Directions To Use',
      localized: true,
    },
    {
      type: 'textarea',
      name: 'storage',
      label: 'Enter Content For Storage',
      localized: true,
    },
    {
      name: 'disposalOfContainers',
      label: 'Enter Different Points on How To Dispose Containers',
      type: 'array',
      fields: [
        {
          type: 'text',
          name: 'disposalPoints',
          label: 'Enter Disposal Points',
          localized: true,
        },
      ],
    },
    {
      name: 'precautions',
      label: 'Enter Different Precautions Taken By Team',
      type: 'array',
      fields: [
        {
          type: 'text',
          name: 'precautionsPoints',
          label: 'Enter Precautions Points',
          localized: true,
        },
      ],
    },
    {
      type: 'textarea',
      name: 'symptomsOfPoisoning',
      label: 'Enter Different Symptoms Of Poisoning',
      localized: true,
    },
    {
      type: 'array',
      name: 'FirstAidPoints',
      label: 'Enter Different First Aid Points',
      fields: [
        {
          type: 'text',
          name: 'points',
          label: 'Enter Points',
          localized: true,
        },
      ],
    },
    {
      type: 'textarea',
      name: 'antidoteDetails',
      label: 'Enter Antidote Details',
      localized: true,
    },
    {
      type: 'textarea',
      name: 'caution',
      label: 'Enter Cautions Content',
      localized: true,
    },
    // Right Section
    {
      type: 'array',
      name: 'productionDetails',
      label: 'Enter Product Different Production Details ',
      fields: [
        {
          type: 'number',
          name: 'gtin',
          label: 'Enter Global Trade Item Number',
        },
        {
          type: 'text',
          name: 'batchNumber',
          label: 'Enter Batch Number',
        },
        {
          type: 'number',
          name: 'date',
          label: 'Enter Date Of Manufacturing',
          required: true,
          min: 0,
          max: 9999,
          validate: (value: any) => {
            if (value === null || value === undefined) {
              return 'Date is required'
            }

            // handle array case (Payload supports hasMany)
            if (Array.isArray(value)) {
              return 'Only single value allowed'
            }

            const str = value.toString().padStart(4, '0')

            if (str.length !== 4) {
              return 'Enter exactly 4 digits (MMYY)'
            }

            const month = parseInt(str.substring(0, 2), 10)

            if (month < 1 || month > 12) {
              return 'Invalid month (01–12)'
            }

            return true
          },
          hooks: {
            beforeChange: [
              ({ value }) => {
                if (value) {
                  return Number(value.toString().padStart(4, '0'))
                }
                return value
              },
            ],
          },
        },
      ],
    },
    {
      type: 'text',
      name: 'expiryDate',
      label: 'Enter Date Of Expiry',
      localized: true,
    },
    {
      type: 'text',
      name: 'marketedBy',
      label: 'Enter Content For Marketed By Section',
      localized: true,
    },
    {
      type: 'group',
      name: 'address',
      label: 'Enter Content For Address Section',
      fields: [
        {
          type: 'group',
          name: 'manufacturingAddress',
          label: 'Enter Manufacturing Address',
          fields: [
            {
              type: 'text',
              name: 'manufacturingAddressOne',
              label: 'Enter Content For Manufacturing Address Part One',
              localized: true,
            },
            {
              type: 'text',
              name: 'manufacturingAddressTwo',
              label: 'Enter Content For Manufacturing Address Part Two',
              localized: true,
            },
            {
              type: 'text',
              name: 'manufacturingAddressThree',
              label: 'Enter Content For Manufacturing Address Part Three',
              localized: true,
            },
            {
              type: 'text',
              name: 'manufacturingAddressFour',
              label: 'Enter Content For Manufacturing Address Part Four',
              localized: true,
            },
          ],
        },
        {
          type: 'group',
          name: 'registrationCertificateNo',
          label: 'Enter Registration Certificate No Details',
          fields: [
            {
              type: 'text',
              name: 'registrationCertificateNoOne',
              label: 'Enter Content For Manufacturing Address Part One',
              localized: true,
            },
            {
              type: 'text',
              name: 'registrationCertificateNoTwo',
              label: 'Enter Content For Manufacturing Address Part Two',
              localized: true,
            },
            {
              type: 'text',
              name: 'registrationCertificateNoThree',
              label: 'Enter Content For Manufacturing Address Part Three',
              localized: true,
            },
          ],
        },
      ],
    },
    {
      type: 'upload',
      name: 'pictogramImage',
      relationTo: 'media',
      label: 'Upload PictoGram Image',
    },
    {
      type: 'group',
      name: 'basicDetails',
      label: 'Enter Basic Details',
      fields: [
        {
          type: 'number',
          name: 'tollFreeNumber',
          label: 'Enter Toll Free Number',
        },
        {
          type: 'email',
          name: 'email',
          label: 'Enter Email',
        },
        {
          type: 'text',
          name: 'url',
          label: 'Enter Website URL',
        },
      ],
    },
    {
      type: 'array',
      name: 'slug',
      label: 'Generated Slugs',
      admin: {
        readOnly: true,
      },
      fields: [
        {
          type: 'text',
          name: 'value',
        },
      ],
    },
    {
      type: 'select',
      name: 'published',
      label: 'Publication Status',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      defaultValue: 'draft',
      admin: {
        hidden: true,
        description: 'Only one page can be published at a time.',
      },
    },

    {
      type: 'ui',
      name: 'publishControl',
      label: 'Publication Control',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/Publish/LiquidVaporiserPagePublishButton.tsx',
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
