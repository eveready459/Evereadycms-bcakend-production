import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  BoldFeature,
  FixedToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  ParagraphFeature,
  OrderedListFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const ProfessionalLightingPage: CollectionConfig = {
  slug: 'professionalLightingPage',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Lighting Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'professionalLightingPage' }),
    read: Readpermission({ collection: 'professionalLightingPage' }),
    update: Updatepermission({ collection: 'professionalLightingPage' }),
    delete: Deletepermission({ collection: 'professionalLightingPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'professionalLightingPage',
          depth: 2,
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
          collection: 'professionalLightingPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'professionalLightingPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'professionalLightingPage',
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
          label: 'Mobile Banner Image or Video',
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

    // Explore Categories Section
    {
      type: 'group',
      name: 'types',
      label: 'Enter Details About Different Types of Categories Available',
      fields: [
        {
          type: 'text',
          name: 'typesHeading',
          label: 'Enter Heading Title',
        },
        {
          type: 'array',
          name: 'points',
          label: 'Enter Point Description',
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
            },
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'mobileBgImage',
              label: 'Mobile Background Image',
            },
            {
              type: 'upload',
              relationTo: 'productsMedia',
              name: 'categoryImage',
              label: 'Category Product Image',
            },
            {
              name: 'categoryTypeName',
              label: 'Category Type Name',
              type: 'richText',
              editor: lexicalEditor({
                features: () => [BoldFeature(), FixedToolbarFeature()],
              }),
            },
            {
              type: 'text',
              name: 'typeDescription',
              label: 'Category Type Description',
            },
            {
              type: 'checkbox',
              name: 'linkType',
              label: 'Is This an Internal Link?',
              defaultValue: true,
            },
            {
              type: 'text',
              name: 'button',
              label: 'Button Text',
            },
            {
              type: 'text',
              name: 'link',
              label: 'Redirect Link',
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
            {
              type: 'relationship',
              relationTo: 'productSubCategory',
              name: 'subCategoryID',
              label: 'Select Cosumer Lighting Sub Category.',
              filterOptions: async () => {
                const localPayload = await getPayload({ config })
                const result = await localPayload.find({
                  collection: 'productSubCategory',
                  where: {
                    productType: { equals: '68a40bd68967f05874b4e2a4' },
                    productCategory: { equals: '68a40bfb8967f05874b4e326' },
                    status: { equals: 'ACTIVE' },
                  },
                  depth: 0,
                  limit: 0,
                })

                const categoryIDs = result.docs.map((doc) => doc.id)

                return {
                  id: { in: categoryIDs },
                }
              },
            },
          ],
        },
      ],
    },

    // Three Decades Section
    {
      type: 'group',
      label: 'Decades Section Content',
      name: 'DecadesSection',
      fields: [
        {
          type: 'text',
          label: 'Section Heading One',
          name: 'sectionHeadingOne',
          // required: true,
        },
        {
          type: 'text',
          label: 'Section Heading Two',
          name: 'sectionHeadingTwo',
          // required: true,
        },
        {
          type: 'richText',
          label: 'Section Description',
          name: 'sectionDescription',
          editor: lexicalEditor({
            features: ({ defaultFeatures }) => [
              ...defaultFeatures,
              FixedToolbarFeature(),
            ],
          }),
          // required: true,
        },
      ],
    },

    // Video Slider Section
    {
      name: 'aboutImageSlider',
      label: 'About Image Slider',
      type: 'array',
      fields: [
        {
          type: 'text',
          name: 'title',
          label: 'Upload Title',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'thumbnail',
          label: 'Thumbnail Image',
        },
      ],
    },

    // FAQ Section
    {
      type: 'group',
      name: 'faqSection',
      label: 'FAQ Section',
      fields: [
        {
          name: 'heading',
          label: 'FAQ Heading',
          type: 'text',
        },
        {
          name: 'items',
          label: 'FAQ Items',
          type: 'array',
          fields: [
            {
              type: 'text',
              name: 'question',
              label: 'Question',
            },
            {
              name: 'answer',
              label: 'Answer',
              type: 'richText',
              editor: lexicalEditor({
                features: () => [
                  BoldFeature(),
                  ItalicFeature(),
                  LinkFeature(),
                  ParagraphFeature(),
                  UnorderedListFeature(),
                  OrderedListFeature(),
                  FixedToolbarFeature(),
                ],
              }),
            },
          ],
        },
      ],
    },

    // Search Keywords
    {
      type: 'textarea',
      name: 'keywords',
      label: 'Enter Keywords For Search Keywords',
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
          Field:
            'src/collections/Buttons/Publish/Lighting/ProfessionalLightingPagePublishButton.tsx',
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
