import type { CollectionConfig } from 'payload'
import { generateQR } from './QrGenerator/generateQR'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const PageQr: CollectionConfig = {
  slug: 'pageQr',
  admin: {
    useAsTitle: 'page',
    group: 'Page QR',
  },
  access: {
    create: Createpermission({ collection: 'pageQr' }),
    read: Readpermission({ collection: 'pageQr' }),
    update: Updatepermission({ collection: 'pageQr' }),
    delete: Deletepermission({ collection: 'pageQr' }),
  },
  hooks: {
    beforeChange: [generateQR],
  },
  fields: [
    {
      name: 'qrValue',
      type: 'text',
      required: true,
      label: 'Text / URL for QR',
    },
    {
      name: 'page',
      type: 'text',
      required: true,
      label: 'Enter Page Name for QR',
    },
    {
      name: 'qrCode',
      type: 'upload',
      relationTo: 'media',
      label: 'Generated QR Code',
      admin: { readOnly: true },
    },
  ],
}
