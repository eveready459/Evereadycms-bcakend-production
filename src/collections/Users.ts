import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    group: 'Authentication',
  },
  access: {
    create: Createpermission({ collection: 'users' }),
    read: () => true,
    update: Updatepermission({ collection: 'users' }),
    delete: Deletepermission({ collection: 'users' }),
  },
  auth: {
    useAPIKey: true,
  },
  endpoints: [
    {
      path: '/list-collections',
      method: 'get',
      handler: async (req) => {
        const collections = req?.payload?.config?.collections.map(
          (col: { slug: string }) => col.slug,
        )
        return Response.json({
          data: collections,
        })
      },
    },
  ],
  fields: [
    {
      name: 'role',
      type: 'relationship',
      relationTo: 'role',
      admin: {
        placeholder: 'Please select Role Type',
      },
      required: true,
    },
  ],
}
