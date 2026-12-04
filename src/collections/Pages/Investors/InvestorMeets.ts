import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const InvestorMeet: CollectionConfig = {
  slug: 'investorsMeet',
  admin: {
    group: 'Investors',
    useAsTitle: 'title',
    defaultColumns: ['title', 'status'],
  },
  access: {
    create: Createpermission({ collection: 'investorsMeet' }),
    read: Readpermission({ collection: 'investorsMeet' }),
    update: Updatepermission({ collection: 'investorsMeet' }),
    delete: Deletepermission({ collection: 'investorsMeet' }),
  },
  fields: [
    {
      type: 'text',
      name: 'title',
      label: 'Meeting Title',
      required: true,
    },
    {
      type: 'group',
      name: 'yearRanges',
      label: 'Year & Quarter Details',
      fields: [
        {
          type: 'relationship',
          relationTo: 'year',
          name: 'financialYear',
          label: 'Select Financial Year',
          required: true,
        },
        {
          type: 'array',
          name: 'quarters',
          label: 'Quarters',
          fields: [
            {
              type: 'select',
              name: 'quarter',
              label: 'Select Quarter',
              options: [
                { label: 'Q1', value: 'Q1' },
                { label: 'Q2', value: 'Q2' },
                { label: 'Q3', value: 'Q3' },
                { label: 'Q4', value: 'Q4' },
              ],
              required: true,
            },
            {
              type: 'array',
              name: 'quarterDetails',
              label: 'Quarter Details',
              fields: [
                {
                  type: 'date',
                  name: 'meetingDate',
                  label: 'Meeting Date',
                  required: true,
                },
                {
                  type: 'text',
                  name: 'meetingTitle',
                  label: 'Meeting Title / Heading',
                  required: true,
                },
                {
                  type: 'select',
                  name: 'mediaType',
                  label: 'Media Type',
                  options: [
                    { label: 'PDF Document', value: 'PDF' },
                    { label: 'Audio File', value: 'AUDIO' },
                  ],
                  required: true,
                },
                {
                  type: 'upload',
                  relationTo: 'document',
                  name: 'mediaFile',
                  label: 'Upload Media File',
                  required: true,
                },
              ],
            },
          ],
        },
      ],
    },
    // Status Section
    {
      type: 'text',
      name: 'status',
      defaultValue: 'ACTIVE',
      admin: {
        hidden: true,
      },
    },
    // Status Toggle
    {
      type: 'ui',
      name: 'IsActiveUI',
      label: 'Active Status',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/StatusToggle/Investors/InvestorMeetActiveButton.tsx',
        },
      },
    },
  ],
}
