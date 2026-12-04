import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const InvestorPresentations: CollectionConfig = {
  slug: 'investorPresentations',
  admin: {
    group: 'Investors',
    useAsTitle: 'reportYear',
  },
  access: {
    create: Createpermission({ collection: 'investorPresentations' }),
    read: Readpermission({ collection: 'investorPresentations' }),
    update: Updatepermission({ collection: 'investorPresentations' }),
    delete: Deletepermission({ collection: 'investorPresentations' }),
  },
  fields: [
    {
      name: 'reportYear',
      label: 'Report Year',
      type: 'relationship',
      relationTo: 'year',
    },
    {
      type: 'array',
      name: 'reportDocuments',
      label: 'Documents',
      fields: [
        {
          name: 'documentTitle',
          type: 'text',
          label: 'Document Title',
        },
        {
          name: 'documentFile',
          type: 'upload',
          label: 'Upload Document',
          relationTo: 'document',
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
            'src/collections/Buttons/StatusToggle/Investors/InvestorPresentationActiveButton.tsx',
        },
      },
    },
  ],
}
