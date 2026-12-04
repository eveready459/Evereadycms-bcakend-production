import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'

export const AboutDummy: CollectionConfig = {
  slug: 'AboutDummy',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'id'],
    group: 'Pages',
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'AboutDummy',
          depth: 1,
          limit: 1,
        })
        return Response.json({
          data: documents.docs[0],
        })
      },
    },
  ],

  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Page Title',
      required: true,
    },
    {
      name: 'sub-heading',
      type: 'text',
      label: 'Sub Heading',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Description',
    },
    {
      name: 'bannerImage',
      type: 'upload',
      label: 'Banner Image',
      relationTo: 'media',
    },
  ],
}
