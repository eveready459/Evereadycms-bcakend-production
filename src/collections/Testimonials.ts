import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'

export const Testimonial: CollectionConfig = {
  slug: 'testimonial',
  admin: {
    useAsTitle: 'personImage',
    defaultColumns: ['personImage', 'type', 'status'],
    group: 'Testimonials',
  },
  access: {
    create: Createpermission({ collection: 'testimonial' }),
    read: Readpermission({ collection: 'testimonial' }),
    update: Updatepermission({ collection: 'testimonial' }),
    delete: Deletepermission({ collection: 'testimonial' }),
  },
  fields: [
    // Testimonial Type
    {
      name: 'type',
      type: 'select',
      required: true,
      label: 'Testimonial Type',
      options: [
        {
          label: 'Video Message',
          value: 'video',
        },
        {
          label: 'Text Message',
          value: 'text',
        },
      ],
    },
    // Testimonial Image
    {
      type: 'upload',
      relationTo: 'testimonialsMedia',
      name: 'personImage',
      label: 'Person Image',
      required: true,
    },
    // Testimonial Video
    {
      type: 'upload',
      relationTo: 'testimonialsMedia',
      name: 'testimonialVideo',
      label: 'Testimonial Video',
      admin: {
        condition: (_, siblingData) => {
          return siblingData?.type == 'video' ? true : false
        },
      },
    },
    {
      label: 'Testimonial Messages',
      name: 'testimonialMessages',
      type: 'richText',
      required: true,
      editor: lexicalEditor({
        features: () => [BoldFeature(), FixedToolbarFeature()],
      }),
    },
    {
      type: 'text',
      name: 'personName',
      label: 'Enter Person Name',
    },
    {
      type: 'text',
      name: 'personDesignation',
      label: 'Enter Person Designation',
    },
    {
      type: 'text',
      name: 'status',
      defaultValue: 'ACTIVE',
      admin: {
        hidden: true,
      },
    },
    {
      type: 'ui',
      name: 'togglestatus',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/StatusToggle/TokenActiveButton.tsx',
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
