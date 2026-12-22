import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const LvAddress: CollectionConfig = {
  slug: 'lvAddress',
  admin: {
    defaultColumns: ['published', 'manufacturingAddress.manufacturingAddress', 'id'],
    group: 'LV Multi Language Page Components',
  },
  access: {
    create: Createpermission({ collection: 'lvAddress' }),
    read: Readpermission({ collection: 'lvAddress' }),
    update: Updatepermission({ collection: 'lvAddress' }),
    delete: Deletepermission({ collection: 'lvAddress' }),
  },
  fields: [
    {
      type: 'text',
      name: 'manufacturingAddress',
      label: 'Enter Content For Manufacturing Address',
      localized: true,
    },
    {
      type: 'text',
      name: 'registrationCertificateNoDetails',
      label: 'Enter Content For Manufacturing Address',
      localized: true,
    },
  ],
}
