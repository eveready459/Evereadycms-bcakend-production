import type { CollectionConfig } from 'payload'

export const DummyTalent: CollectionConfig = {
  slug: 'dummyTalent',

  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'id'],
    group: 'Pages',
  },

  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      

    },
    {
      name: 'description',
      type: 'textarea',
    },

  ],
}
