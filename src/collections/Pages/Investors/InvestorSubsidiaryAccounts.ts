import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const InvestorSubsidiaryAccounts: CollectionConfig = {
  slug: 'investorSubsidiaryAccounts',
  admin: {
    group: 'Investors',
    useAsTitle: 'reportYear',
    defaultColumns: ['reportYear', 'documents', 'status'],
  },
  access: {
    create: Createpermission({ collection: 'investorSubsidiaryAccounts' }),
    read: Readpermission({ collection: 'investorSubsidiaryAccounts' }),
    update: Updatepermission({ collection: 'investorSubsidiaryAccounts' }),
    delete: Deletepermission({ collection: 'investorSubsidiaryAccounts' }),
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
      label: 'Subsidiary Accounts Documents',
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
      ],
    },
    // Hidden Status Field (default: ACTIVE)
    {
      type: 'text',
      name: 'status',
      label: 'Record Status',
      defaultValue: 'ACTIVE',
      admin: {
        hidden: true, // stored in DB, hidden in Admin UI
      },
    },
    // Sidebar Toggle for Status
    {
      type: 'ui',
      name: 'statusToggle',
      label: 'Active / Inactive',
      admin: {
        position: 'sidebar',
        components: {
          Field:
            'src/collections/Buttons/StatusToggle/Investors/InvestorSubsidiaryAccountsActiveButton.tsx',
        },
      },
    },
  ],
}
