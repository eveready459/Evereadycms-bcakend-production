import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const InvestorAssociatesAccounts: CollectionConfig = {
  slug: 'investorAssociatesAccounts',
  admin: {
    group: 'Investors',
    useAsTitle: 'reportYear',
    defaultColumns: ['reportYear', 'document', 'status'],
  },
  access: {
    create: Createpermission({ collection: 'investorAssociatesAccounts' }),
    read: Readpermission({ collection: 'investorAssociatesAccounts' }),
    update: Updatepermission({ collection: 'investorAssociatesAccounts' }),
    delete: Deletepermission({ collection: 'investorAssociatesAccounts' }),
  },
  fields: [
    {
      name: 'reportYear',
      label: 'Report Year',
      type: 'relationship',
      relationTo: 'year',
    },
    // Upload Documents & Document Heading
    {
      name: 'documents',
      type: 'array',
      label: 'Associate Accounts Documents',
      fields: [
        {
          type: 'richText',
          name: 'documentHeading',
          label: 'Document Heading',
          editor: lexicalEditor({
            features: () => [BoldFeature(), FixedToolbarFeature()],
          }),
        },
        {
          type: 'upload',
          name: 'file',
          label: 'Upload File',
          relationTo: 'document',
        },
        {
          type: 'textarea',
          name: 'note',
          label: 'Enter Note For PDF',
        },
      ],
    },

    // Status Section
    {
      type: 'text',
      name: 'status',
      defaultValue: 'ACTIVE',
      admin: {
        hidden: true, // hides from admin UI but stores in DB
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
          Field:
            'src/collections/Buttons/StatusToggle/Investors/InvestorAssociatesAccountsActiveButton.tsx',
        },
      },
    },
  ],
}
