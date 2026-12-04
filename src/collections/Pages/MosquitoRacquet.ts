import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const MosquitoRacquetPage: CollectionConfig = {
  slug: 'mosquitoRacquetPage',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'mosquitoRacquetPage' }),
    // read: Readpermission({ collection: 'mosquitoRacquetPage' }),
    read: () => false,
    update: Updatepermission({ collection: 'mosquitoRacquetPage' }),
    delete: Deletepermission({ collection: 'mosquitoRacquetPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'mosquitoRacquetPage',
          depth: 9,
          limit: 1,
          where: {
            published: { equals: 'published' },
          },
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
          collection: 'mosquitoRacquetPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'mosquitoRacquetPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'mosquitoRacquetPage',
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
    // Hero Section
    {
      label: 'Banner Details',
      name: 'bannerDetails',
      type: 'group',
      required: true,
      fields: [
        {
          type: 'relationship',
          name: 'desktop',
          label: 'Desktop Banner Image',
          relationTo: 'bannerMedia',
          required: true,
          admin: {
            appearance: 'drawer',
          },
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
        },
        {
          type: 'relationship',
          name: 'mobile',
          label: 'Mobile Banner Image',
          relationTo: 'bannerMedia',
          required: true,
          admin: {
            appearance: 'drawer',
          },
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
        },
      ],
    },

    // H1 Heading
    {
      type: 'text',
      name: 'categoryHeadingOne',
      label: 'Category Heading For H1',
    },

    {
      label: `Mosquito's Favorite Snack`,
      type: 'group',
      name: 'favoriteSnack',
      fields: [
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'bannerImage',
          label: 'Banner Image',
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
        },
        {
          type: 'array',
          name: 'features',
          label: 'Features',
          fields: [
            {
              type: 'upload',
              relationTo: 'iconMedia',
              name: 'icon',
              label: 'Icon',
            },
            {
              type: 'text',
              name: 'title',
              label: 'Title',
            },
            {
              type: 'text',
              name: 'description',
              label: 'Description',
            },
          ],
        },
      ],
    },

    // Category Types Section
    {
      type: 'group',
      name: 'categoryType',
      label: 'Category Types Section',
      fields: [
        {
          type: 'text',
          name: 'categoryHeading',
          label: 'Category Heading',
          // required: true,
        },
        {
          type: 'array',
          name: 'productsType',
          label: 'Item Types',
          // required: true,
          fields: [
            {
              type: 'upload',
              name: 'logoImage',
              relationTo: 'media',
              label: 'Logo Image',
            },
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'bgImage',
              label: 'Background Image',
              // required: true,
            },
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'mobileBgImage',
              label: 'Mobile Background Image',
              // required: true,
            },
            {
              type: 'upload',
              relationTo: 'productsMedia',
              name: 'categoryImage',
              label: 'Category Product Image',
              // required: true,
            },
            {
              name: 'categoryTypeName',
              label: 'Category Type Name',
              type: 'richText',
              editor: lexicalEditor({
                features: () => [BoldFeature(), FixedToolbarFeature()],
              }),
              // required: true,
            },
            {
              type: 'text',
              name: 'typeDescription',
              label: 'Category Type Description',
              // required: true,
            },
            {
              type: 'text',
              name: 'button',
              label: 'Button Text',
              // required: true,
            },
            {
              type: 'checkbox',
              name: 'linkType',
              label: 'Is This an Internal Link?',
              defaultValue: true,
              // required: true,
            },
            {
              type: 'text',
              name: 'link',
              label: 'Redirect Link',
              // required: true,
              validate: (
                value: string | string[] | null | undefined,
                { siblingData }: { siblingData?: any },
              ): string | true => {
                const isInternal = siblingData?.linkType
                const link = siblingData?.link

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

    // Reasons Section
    {
      type: 'group',
      name: 'reason',
      label: 'Why Choose Eveready',
      fields: [
        {
          name: 'heading1',
          label: 'Top Heading',
          type: 'text',
          // required: true,
        },
        {
          name: 'heading2',
          label: 'Bottom Heading',
          type: 'text',
        },
        {
          type: 'array',
          name: 'reasonComponents',
          label: 'Reasons List',
          fields: [
            {
              type: 'text',
              name: 'reasonHeading',
              label: 'Reason Title',
              // required: true,
            },
            {
              type: 'text',
              name: 'reasonDescription',
              label: 'Reason Description',
              // required: true,
            },
            {
              type: 'upload',
              relationTo: 'iconMedia',
              name: 'image',
              label: 'Associated Image',
              filterOptions: () => ({
                mimeType: { contains: 'image/gif' },
              }),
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
      filterOptions: {
        status: { equals: 'ACTIVE' },
      },
    },

    // Warrenty Form
    {
      type: 'group',
      name: 'warrentyFormSection',
      label: 'Warrenty Form Section',
      fields: [
        {
          type: 'text',
          name: 'formAnchorId',
          label: 'Form Anchor ID',
          admin: {
            description:
              'Provide a unique ID for this form to enable smooth scrolling or direct linking.',
          },
        },
        {
          type: 'text',
          name: 'formCategory',
          label: 'Enter Warrenty Form Product Category',
        },
        {
          type: 'text',
          name: 'heading',
          label: 'Form Heading',
        },
        // {
        //   type: 'richText',
        //   name: 'description',
        //   label: 'Form Description',
        //   editor: lexicalEditor({
        //     features: () => [BoldFeature(), FixedToolbarFeature()],
        //   }),
        // },
        // {
        //   type: 'richText',
        //   name: 'note',
        //   label: 'Form Note',
        //   editor: lexicalEditor({
        //     features: () => [
        //       BoldFeature(),
        //       ItalicFeature(),
        //       LinkFeature(),
        //       ParagraphFeature(),
        //       FixedToolbarFeature()],
        //   }),
        // },
        {
          type: 'relationship',
          relationTo: 'mosquitoRacquet-products',
          name: 'products',
          label: 'Different Product Names to Display in Form',
          hasMany: true,
        },
        {
          type: 'array',
          label: 'Terms & Conditions',
          name: 'terms_conditions',
          fields: [
            {
              type: 'group',
              name: 'condition_group',
              label: 'Condition Group',
              fields: [
                {
                  type: 'text',
                  name: 'condition_heading',
                  label: 'Enter Condition Heading',
                },
                {
                  type: 'array',
                  name: 'condition_points',
                  label: 'Condition Points',
                  fields: [
                    {
                      type: 'text',
                      name: 'point',
                      label: 'Condition Point',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // Publish Status (Hidden)
    {
      type: 'select',
      name: 'published',
      label: 'Page Status',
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
        description: 'Only one page can be published at a time.',
      },
    },

    // Publish Button UI
    {
      type: 'ui',
      name: 'publishControl',
      label: 'Publish Page',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/Publish/MosquitoRacquetPagePublishButton.tsx',
        },
      },
    },

    // Back Button UI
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
