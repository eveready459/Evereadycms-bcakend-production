import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const InvestorAnnualReports: CollectionConfig = {
  slug: 'investorAnnualReports',
  admin: {
    group: 'Investors',
    useAsTitle: 'reportYear',
    defaultColumns: ['reportYear', 'reports', 'document', 'status'],
  },
  access: {
    create: Createpermission({ collection: 'investorAnnualReports' }),
    read: Readpermission({ collection: 'investorAnnualReports' }),
    update: Updatepermission({ collection: 'investorAnnualReports' }),
    delete: Deletepermission({ collection: 'investorAnnualReports' }),
  },
  fields: [
    {
      name: 'reportYear',
      label: 'Report Year',
      type: 'relationship',
      relationTo: 'year',
    },
    {
      type: 'group',
      name: 'reports',
      label: 'Annual Reports Values',
      fields: [
        {
          name: 'turnover',
          type: 'number',
          label: 'Enter TURNOVER Value',
        },
        {
          name: 'pat',
          type: 'number',
          label: 'Enter PROFIT AFTER TAX Value',
        },
        {
          name: 'eps',
          type: 'number',
          label: 'Enter EARNINGS PER SHARE Value',
        },
        {
          name: 'mcap',
          type: 'number',
          label: 'Enter MARKET CAPITALISATION Value',
        },
        {
          name: 'ebitda',
          type: 'number',
          label: 'Enter EBTDA Value',
        },
        {
          name: 'cfo',
          type: 'number',
          label: 'Enter CASH FROM OPERATIONS Value',
        },
        {
          name: 'dps',
          type: 'number',
          label: 'Enter DIVIDEND PER SHARE Value',
        },
      ],
    },
    {
      type: 'upload',
      name: 'document',
      relationTo: 'document',
      label: 'Please Upload Financial Year Document',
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
          Field: 'src/collections/Buttons/StatusToggle/Investors/InvestorAnnualActiveButton.tsx',
        },
      },
    },
  ],
}
