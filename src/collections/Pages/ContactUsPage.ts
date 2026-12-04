import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  BoldFeature,
  FixedToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const ContactUsPage: CollectionConfig = {
  slug: 'contactUsPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'contactUsPage' }),
    read: Readpermission({ collection: 'contactUsPage' }),
    update: Updatepermission({ collection: 'contactUsPage' }),
    delete: Deletepermission({ collection: 'contactUsPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'contactUsPage',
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

        const allDocs = await payload.find({
          collection: 'contactUsPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'contactUsPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'contactUsPage',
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
      type: 'group',
      label: 'Hero Section',
      name: 'hero',
      fields: [
        {
          type: 'text',
          name: 'primaryHeading',
          label: 'Enter Content For Hero Banner Primary Heading',
          // required: true,
        },
        {
          type: 'text',
          name: 'secondaryHeading',
          label: 'Enter Content For Hero Banner Secondary Heading',
          // required: true,
        },
        {
          type: 'text',
          name: 'description',
          label: 'Enter Content For Hero Banner Description',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'backgroundImage',
          label: 'Background Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'backgroundImageMobile',
          label: 'Background Image For Mobile',
          // required: true,
        },
      ],
    },

    // Address Section
    {
      type: 'group',
      name: 'addressSection',
      label: 'Enter Content For Address Section',
      fields: [
        {
          type: 'text',
          name: 'title',
          label: 'Enter Title For Address Section',
        },
        {
          type: 'array',
          name: 'address',
          label: 'Enter Address Details',
          fields: [
            {
              type: 'text',
              label: 'Enter Address',
              name: 'val',
            },
          ],
        },
        {
          type: 'email',
          name: 'email',
          label: 'Enter Email Address',
        },
        {
          type: 'text',
          name: 'contactNo',
          label: 'Enter Contact No',
        },
        {
          type: 'text',
          name: 'faxNo',
          label: 'Enter Fax No',
        },
        {
          type: 'text',
          name: 'location',
          label: 'Enter Map Location',
        },
      ],
    },

    // FeedBack Form Section

    {
      type: 'group',
      name: 'feedback',
      label: 'Enter Feed Back Form Details',
      fields: [
        {
          type: 'text',
          name: 'headingOne',
          label: 'Enter Content For Heading One',
        },
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Enter Content For Heading Two',
        },
        {
          type: 'text',
          name: 'headingDescription',
          label: 'Enter Content For Heading Description',
        },
        {
          type: 'relationship',
          name: 'products',
          relationTo: 'productTypes',
          hasMany: true,
          label: 'Select Product Segments You WIsh To Display in the Form.',
        },
        {
          type: 'array',
          name: 'formTypes',
          label: 'Enter Types of Form You Wish To Have',
          fields: [
            {
              type: 'text',
              name: 'label',
              label: 'Enter Form Type',
            },
          ],
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Form Background Desktop Image',
          name: 'desktopBgImage',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Form Background Mobile Image',
          name: 'mobileBgImage',
        },
      ],
    },

    // WhatsApp Section
    {
      type: 'group',
      name: 'contact',
      label: 'Enter Contact For WhatsApp',
      fields: [
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Background Desktop Image',
          name: 'desktopBgImage',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Background Mobile Image',
          name: 'mobileBgImage',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Upload Mobile Image',
          name: 'mobileImage',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Upload QR Code',
          name: 'qrCode',
        },
        {
          type: 'text',
          name: 'heading',
          label: 'Enter Heading For WhatsApp Contact Section',
        },
        {
          type: 'richText',
          name: 'details',
          label: 'Enter WhatsApp Contact Details',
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
        {
          type: 'group',
          name: 'button',
          label: 'Enter Details For Button',
          fields: [
            {
              label: 'Enter Titile For Button',
              type: 'text',
              name: 'buttonTitle',
            },
            {
              label: 'Enter Link For Button',
              type: 'text',
              name: 'buttonUrl',
            },
          ],
        },
        {
          type: 'richText',
          name: 'connectDetails',
          label: 'Enter Other Contact Details',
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

    // Check Publish Status
    {
      type: 'select',
      name: 'published',
      label: 'Publication Status',
      // required: true,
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
          Field: 'src/collections/Buttons/Publish/ContactUsPagePublishButton.tsx',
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
