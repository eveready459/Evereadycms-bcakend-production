import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const ProjectGoGreen: CollectionConfig = {
  slug: 'projectGoGreen',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Sustainability',
  },
  access: {
    create: Createpermission({ collection: 'projectGoGreen' }),
    read: Readpermission({ collection: 'projectGoGreen' }),
    update: Updatepermission({ collection: 'projectGoGreen' }),
    delete: Deletepermission({ collection: 'projectGoGreen' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'projectGoGreen',
          depth: 2,
          limit: 1,
          where: { published: { equals: 'published' } },
        })
        return Response.json({
          data: documents.docs[0],
        })
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ req, data, operation }) => {
        const payload = req.payload

        const allDocs = await payload.find({
          collection: 'projectGoGreen',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'projectGoGreen',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'projectGoGreen',
                id: doc.id,
                data: { published: 'draft' },
              })
            }
          }
        } else {
          data.published = data.published || 'draft'
        }

        return data
      },
    ],
  },
  fields: [
    // Home Banner Section
    {
      label: 'Home Banner',
      name: 'homeBanner',
      type: 'group',
      required: true,
      fields: [
        {
          type: 'relationship',
          name: 'desktopImage',
          label: 'Desktop Banner Image',
          relationTo: 'bannerMedia',
          required: true,
          admin: { appearance: 'drawer' },
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
        },
        {
          type: 'relationship',
          name: 'mobileImage',
          label: 'Mobile Banner Image',
          relationTo: 'bannerMedia',
          required: true,
          admin: { appearance: 'drawer' },
          filterOptions: () => ({
            mimeType: { contains: 'image' },
          }),
        },
      ],
    },

    // Project Overview
    {
      label: 'Project Overview',
      name: 'projectOverview',
      type: 'group',
      fields: [
        {
          type: 'text',
          name: 'title',
          label: 'Project Title',
        },
        {
          type: 'text',
          name: 'summary',
          label: 'Short Description',
        },
      ],
    },

    // Detailed Project Sections
    {
      label: 'Detailed Sections',
      name: 'detailedSections',
      type: 'array',
      fields: [
        {
          type: 'text',
          name: 'sectionTitle',
          label: 'Section Title',
        },
        {
          type: 'richText',
          name: 'mainContent',
          label: 'Main Content',
          editor: lexicalEditor({
            features: () => [BoldFeature(), FixedToolbarFeature()],
          }),
        },
        {
          type: 'richText',
          name: 'additionalContent',
          label: 'Additional Content',
          editor: lexicalEditor({
            features: () => [BoldFeature(), FixedToolbarFeature()],
          }),
        },

        // Initiatives / Details
        {
          label: 'Initiatives',
          name: 'initiatives',
          type: 'array',
          fields: [
            {
              label: 'Initiative',
              name: 'initiative',
              type: 'group',
              fields: [
                {
                  type: 'text',
                  name: 'initiativeTitle',
                  label: 'Initiative Title',
                },
                {
                  type: 'checkbox',
                  name: 'enableOther',
                  label: 'Add Additional Site Details',
                  defaultValue: false,
                },
                {
                  type: 'array',
                  name: 'sites',
                  label: 'Sites for Rationale',
                  admin: {
                    condition: (_, siblingData) => {
                      return !!siblingData?.enableOther
                    },
                  },
                  fields: [
                    {
                      type: 'text',
                      name: 'siteName',
                      label: 'Site Name',
                    },
                    {
                      type: 'array',
                      name: 'rationalePoints',
                      label: 'Rationale Details',
                      fields: [
                        {
                          type: 'text',
                          name: 'point',
                          label: 'Enter Rationale Point',
                        },
                      ],
                    },
                  ],
                },

                {
                  type: 'array',
                  label: 'Objectives & Outcomes',
                  name: 'objectivesAndOutcomes',
                  fields: [
                    {
                      type: 'text',
                      name: 'objectiveTitle',
                      label: 'Objective Title',
                    },
                    {
                      type: 'textarea',
                      name: 'objectiveDescription',
                      label: 'Objective Description',
                    },
                  ],
                },
                {
                  type: 'array',
                  name: 'gallery',
                  label: 'Gallery Images',
                  fields: [
                    {
                      type: 'upload',
                      relationTo: 'bannerMedia',
                      name: 'image',
                      label: 'Upload Image',
                      filterOptions: {
                        mimeType: { contains: 'image' },
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // Check Publish Status
    {
      type: 'select',
      name: 'published',
      label: 'Publication Status',
      //required: true,
      options: [
        {
          label: 'Draft',
          value: 'draft',
        },
        {
          label: 'Published',
          value: 'published',
        },
      ],
      defaultValue: 'draft',
      admin: {
        hidden: true,
        description: 'Only one homepage can be published at a time.',
      },
    },

    // Check Publish Status UI
    {
      type: 'ui',
      name: 'publishControl',
      label: 'Publication Control',
      admin: {
        position: 'sidebar',
        components: {
          Field:
            'src/collections/Buttons/Publish/Sustainability/ProjectGoGreenPagePublishButton.tsx',
        },
      },
    },

    // Go Back Button
    {
      type: 'ui',
      name: 'back',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/Common/BackButton.tsx',
        },
      },
    },
  ],
}
