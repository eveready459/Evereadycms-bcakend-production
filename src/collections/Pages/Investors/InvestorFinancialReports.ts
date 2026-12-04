import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const InvestorFinancialReports: CollectionConfig = {
  slug: 'investorFinancialReports',
  admin: {
    group: 'Investors',
    useAsTitle: 'financialYear',
    defaultColumns: ['financialYear', 'status'],
  },
  access: {
    create: Createpermission({ collection: 'investorFinancialReports' }),
    read: Readpermission({ collection: 'investorFinancialReports' }),
    update: Updatepermission({ collection: 'investorFinancialReports' }),
    delete: Deletepermission({ collection: 'investorFinancialReports' }),
  },
  fields: [
    {
      name: 'financialYear',
      label: 'Financial Year',
      type: 'relationship',
      relationTo: 'year',
    },
    {
      name: 'document',
      label: 'Upload Annual Report Document',
      relationTo: 'document',
      type: 'upload',
    },
    {
      name: 'quarterlyReports',
      type: 'group',
      label: 'Upload Documents Quarterly',
      fields: [
        {
          type: 'upload',
          relationTo: 'document',
          label: 'Upload Q1 Report',
          name: 'q1Report',
        },
        {
          type: 'text',
          label: 'Enter Q1 Report label',
          name: 'q1Label',
          defaultValue: 'Q1',
          admin: {
            readOnly: true,
          },
        },
        {
          type: 'upload',
          relationTo: 'document',
          label: 'Upload Q2 Report',
          name: 'q2Report',
        },
        {
          type: 'text',
          label: 'Enter Q2 Report label',
          name: 'q2Label',
          defaultValue: 'Q2',
          admin: {
            readOnly: true,
          },
        },
        {
          type: 'upload',
          relationTo: 'document',
          label: 'Upload Q3 Report',
          name: 'q3Report',
        },
        {
          type: 'text',
          label: 'Enter Q3 Report label',
          name: 'q3Label',
          defaultValue: 'Q3',
          admin: {
            readOnly: true,
          },
        },
        {
          type: 'upload',
          relationTo: 'document',
          label: 'Upload Q4 Report',
          name: 'q4Report',
        },
        {
          type: 'text',
          label: 'Enter Q4 Report label',
          name: 'q4Label',
          defaultValue: 'Q4',
          admin: {
            readOnly: true,
          },
        },
      ],
    },
    // Status Section
    {
      type: 'text',
      name: 'status',
      label: 'Status',
      defaultValue: 'ACTIVE',
      admin: { hidden: true },
    },
    // Sidebar Toggle for Status
    {
      type: 'ui',
      name: 'activeStatusToggle',
      label: 'Active Status',
      admin: {
        position: 'sidebar',
        components: {
          Field:
            'src/collections/Buttons/StatusToggle/Investors/InvestorFinancialReportsActiveButton.tsx',
        },
      },
    },
  ],
}
