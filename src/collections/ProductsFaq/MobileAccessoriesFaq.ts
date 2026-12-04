import type { CollectionConfig } from 'payload'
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

export const MobileAccessoriesFaq: CollectionConfig = {
  slug: 'mobileAccessoriesFaq',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'status'],
    group: "FAQ'S",
  },
  access: {
    create: Createpermission({ collection: 'mobileAccessoriesFaq' }),
    read: Readpermission({ collection: 'mobileAccessoriesFaq' }),
    update: Updatepermission({ collection: 'mobileAccessoriesFaq' }),
    delete: Deletepermission({ collection: 'mobileAccessoriesFaq' }),
  },
  fields: [
    {
      label: 'Please Select Mobile Accessories Product For The FAQ.',
      name: 'title',
      type: 'relationship',
      relationTo: 'mobile-accessories-products',
      required: true,
    },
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
          Field: 'src/collections/Buttons/StatusToggle/FAQ/MobileAccessoriesFAQActiveButton.tsx',
        },
      },
    },
  ],
}
