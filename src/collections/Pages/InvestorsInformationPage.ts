import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

const extractLexicalText = (richText: any): string => {
  if (!richText?.root?.children) return ''

  return richText.root.children
    .map((paragraph: any) => paragraph.children?.map((child: any) => child.text || '').join(''))
    .join(' ')
}

export const InvestorsInformationPages: CollectionConfig = {
  slug: 'investorsInformationPage',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Investor Sub Pages',
  },
  access: {
    create: Createpermission({ collection: 'investorsInformationPage' }),
    read: Readpermission({ collection: 'investorsInformationPage' }),
    update: Updatepermission({ collection: 'investorsInformationPage' }),
    delete: Deletepermission({ collection: 'investorsInformationPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'investorsInformationPage',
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
          collection: 'investorsInformationPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'investorsInformationPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'investorsInformationPage',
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
    //  Hero Banner
    {
      name: 'hero',
      type: 'group',
      label: 'Investor Information',
      fields: [
        {
          type: 'text',
          name: 'heading',
          label: 'Heading',
        },
        {
          type: 'upload',
          name: 'investorInfoImg',
          relationTo: 'bannerMedia',
          label: 'Banner Image',
        },
        {
          type: 'upload',
          name: 'investorInfoImgMobile',
          relationTo: 'bannerMedia',
          label: 'Banner Image Mobile',
        },
      ],
    },

    //  Corporate Governance Section
    {
      name: 'corporateGovernance',
      type: 'group',
      label: 'Corporate Governance Section',
      fields: [
        {
          type: 'text',
          name: 'corporateGovernanceHeading',
          label: 'Enter Heading For corporate Governance Section',
        },
        //  Shareholding Pattern Section
        {
          name: 'shareholdingPatternHeading',
          label: 'Shareholding Pattern Section Heading',
          type: 'text',
        },
        {
          name: 'shareholdingPatternDocuments',
          label: 'Shareholding Pattern Documents',
          type: 'array',
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'reportYear',
              label: 'Report Year',
              type: 'relationship',
              relationTo: 'year',
            },
            {
              name: 'documents',
              type: 'array',
              label: 'Documents',
              admin: {
                initCollapsed: true,
              },
              fields: [
                // {
                //   type: 'richText',
                //   name: 'documentHeading',
                //   label: 'Document Heading',
                //   editor: lexicalEditor({
                //     features: () => [BoldFeature(), FixedToolbarFeature()],
                //   }),
                // },
                {
                  type: 'text',
                  name: 'documentHeadings',
                  label: 'Document Heading',
                  required: true,
                  // admin: {
                  //   hidden: false,
                  // },
                  // hooks: {
                  //   beforeChange: [
                  //     ({ siblingData }) => {
                  //       return extractLexicalText(siblingData.documentHeading)
                  //     },
                  //   ],
                  // },
                },
                {
                  type: 'upload',
                  name: 'file',
                  label: 'Upload File',
                  relationTo: 'document',
                },
              ],
            },
          ],
        },

        //  Corporate Governance Policies
        {
          name: 'policiesHeading',
          label: 'Corporate Governance Policies Heading',
          type: 'text',
        },
        {
          name: 'policiesDocuments',
          label: 'Corporate Governance Policies Documents',
          type: 'array',
          admin: {
            initCollapsed: true,
          },
          fields: [
            // {
            //   type: 'richText',
            //   name: 'documentHeading',
            //   label: 'Document Heading',
            //   editor: lexicalEditor({
            //     features: () => [BoldFeature(), FixedToolbarFeature()],
            //   }),
            // },
            {
              type: 'text',
              name: 'documentHeadings',
              label: 'Document Heading',
              required: true,
              // admin: {
              //   hidden: false,
              // },
              // hooks: {
              //   beforeChange: [
              //     ({ siblingData }) => {
              //       return extractLexicalText(siblingData.documentHeading)
              //     },
              //   ],
              // },
            },
            {
              type: 'upload',
              name: 'file',
              label: 'Upload File',
              relationTo: 'document',
            },
          ],
        },

        //  Corporate Governance Disclosure
        {
          name: 'disclosureHeading',
          label: 'Disclosure under Regulation 46 of SEBI LODR Heading',
          type: 'text',
        },
        {
          name: 'disclosureList',
          label: 'Disclosure Documents List',
          type: 'array',
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'heading',
              label: 'Disclosure Heading',
              type: 'text',
            },
            {
              name: 'isLink',
              type: 'checkbox',
              label: 'Is It a Link?',
            },
            {
              type: 'text',
              name: 'link',
              label: 'Enter Link',
              admin: {
                condition: (_, siblingData) => siblingData?.isLink,
              },
            },
            {
              type: 'array',
              name: 'disclosureDocumentsByYear',
              label: 'Disclosure Documents By Year',
              admin: {
                initCollapsed: true,
              },
              fields: [
                {
                  type: 'checkbox',
                  name: 'enableByYear',
                  label: 'Add Data By Year?',
                  defaultValue: false,
                },
                {
                  name: 'reportYear',
                  label: 'Report Year',
                  type: 'relationship',
                  relationTo: 'year',
                  admin: {
                    condition: (_, siblingData) => siblingData?.enableByYear,
                  },
                },
                {
                  name: 'documents',
                  type: 'array',
                  label: 'Disclosure Documents',
                  admin: {
                    initCollapsed: true,
                  },
                  fields: [
                    // {
                    //   type: 'richText',
                    //   name: 'documentHeading',
                    //   label: 'Document Heading',
                    //   editor: lexicalEditor({
                    //     features: () => [BoldFeature(), FixedToolbarFeature()],
                    //   }),
                    // },
                    {
                      type: 'text',
                      name: 'documentHeadings',
                      label: 'Document Heading',
                      required: true,
                      // hooks: {
                      //   beforeChange: [
                      //     ({ siblingData }) => {
                      //       return extractLexicalText(siblingData.documentHeading)
                      //     },
                      //   ],
                      // },
                    },
                    {
                      type: 'upload',
                      name: 'file',
                      label: 'Upload File',
                      relationTo: 'document',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    //  Credit Rating
    {
      name: 'creditRating', //Group key in API
      type: 'group',
      label: 'Credit Rating Section', //Shown in admin UI
      fields: [
        {
          name: 'creditRatingHeading', //Heading text field
          type: 'text',
          label: 'Credit Rating Section Heading',
        },
        {
          name: 'creditRatingReports', //Array of yearly reports
          type: 'array',
          label: 'Credit Rating Reports By Year',
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'reportYear',
              label: 'Report Year',
              type: 'relationship',
              relationTo: 'year',
            },
            {
              name: 'reportDocuments', //Array of documents inside each report/year
              type: 'array',
              label: 'Documents For This Year',
              admin: {
                initCollapsed: true,
              },
              fields: [
                // {
                //   type: 'richText',
                //   name: 'documentHeading',
                //   label: 'Document Heading / Title',
                //   editor: lexicalEditor({
                //     features: () => [BoldFeature(), FixedToolbarFeature()],
                //   }),
                // },
                {
                  type: 'text',
                  name: 'documentHeadings',
                  label: 'Document Heading',
                  required: true,
                  // hooks: {
                  //   beforeChange: [
                  //     ({ siblingData }) => {
                  //       return extractLexicalText(siblingData.documentHeading)
                  //     },
                  //   ],
                  // },
                },
                {
                  type: 'upload',
                  name: 'file',
                  label: 'Upload File',
                  relationTo: 'document',
                },
              ],
            },
          ],
        },
      ],
    },

    //  DIVIDEND UPDATES
    {
      name: 'dividendUpdates', // Group key in API
      type: 'group',
      label: 'Dividend Updates Section', // Admin UI group title
      fields: [
        {
          type: 'text',
          label: 'Enter Heading For Dividend Updates Section',
          name: 'dividendUpdatesHeading',
        },
        //  Claimed Dividends
        {
          name: 'claimedHeading',
          type: 'text',
          label: 'Claimed Dividend Section Heading',
        },
        {
          name: 'claimedDividendReports', // array of claimed dividend reports by year
          type: 'array',
          label: 'Claimed Dividend Reports By Year',
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'reportYear',
              label: 'Report Year',
              type: 'relationship',
              relationTo: 'year',
            },
            {
              name: 'claimedDividendDocuments', // array of documents inside each year
              type: 'array',
              label: 'Documents For This Year (Claimed)',
              admin: {
                initCollapsed: true,
              },
              fields: [
                // {
                //   type: 'richText',
                //   name: 'documentHeading',
                //   label: 'Document Heading / Title',
                //   editor: lexicalEditor({
                //     features: () => [BoldFeature(), FixedToolbarFeature()],
                //   }),
                // },
                {
                  type: 'text',
                  name: 'documentHeadings',
                  label: 'Document Heading',
                  required: true,
                  // hooks: {
                  //   beforeChange: [
                  //     ({ siblingData }) => {
                  //       return extractLexicalText(siblingData.documentHeading)
                  //     },
                  //   ],
                  // },
                },
                {
                  type: 'upload',
                  name: 'file',
                  label: 'Upload File',
                  relationTo: 'document',
                },
              ],
            },
          ],
        },

        //  Unclaimed Dividends
        {
          name: 'unclaimedHeading',
          type: 'text',
          label: 'Unclaimed Dividend Section Heading',
        },
        {
          name: 'unclaimedDividendReports', // array of unclaimed dividend reports by year
          type: 'array',
          label: 'Unclaimed Dividend Reports By Year',
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'reportYear',
              label: 'Report Year',
              type: 'relationship',
              relationTo: 'year',
            },
            {
              name: 'unclaimedDividendDocuments', // array of documents inside each year
              type: 'array',
              label: 'Documents For This Year (Unclaimed)',
              admin: {
                initCollapsed: true,
              },
              fields: [
                // {
                //   type: 'richText',
                //   name: 'documentHeading',
                //   label: 'Document Heading / Title',
                //   editor: lexicalEditor({
                //     features: () => [BoldFeature(), FixedToolbarFeature()],
                //   }),
                // },
                {
                  type: 'text',
                  name: 'documentHeadings',
                  label: 'Document Heading',
                  required: true,
                  // hooks: {
                  //   beforeChange: [
                  //     ({ siblingData }) => {
                  //       return extractLexicalText(siblingData.documentHeading)
                  //     },
                  //   ],
                  // },
                },
                {
                  type: 'upload',
                  name: 'file',
                  label: 'Upload File',
                  relationTo: 'document',
                },
              ],
            },
          ],
        },
      ],
    },

    //  Events
    {
      name: 'events',
      type: 'group',
      label: 'Events List By Types',
      fields: [
        {
          type: 'text',
          name: 'eventHeading',
          label: 'Enter Heading For Event Section',
        },
        {
          type: 'array',
          name: 'eventTypes',
          label: 'Enter Details For Event Types Section',
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'eventHeading',
              label: 'Event Heading',
              type: 'text',
            },
            {
              name: 'eventsDocuments',
              label: 'Events Documents For This Event/Year',
              type: 'array',
              admin: {
                initCollapsed: true,
              },
              fields: [
                {
                  name: 'reportYear',
                  label: 'Report Year',
                  type: 'relationship',
                  relationTo: 'year',
                },
                //  Upload Documents & Document Heading
                {
                  name: 'eventDocuments',
                  type: 'array',
                  label: 'Events Documents',
                  admin: {
                    initCollapsed: true,
                  },
                  fields: [
                    // {
                    //   type: 'richText',
                    //   name: 'documentHeading',
                    //   label: 'Document Heading / Title',
                    //   editor: lexicalEditor({
                    //     features: () => [BoldFeature(), FixedToolbarFeature()],
                    //   }),
                    // },
                    {
                      type: 'text',
                      name: 'documentHeadings',
                      label: 'Document Heading',
                      required: false,
                      // hooks: {
                      //   beforeChange: [
                      //     ({ siblingData }) => {
                      //       return extractLexicalText(siblingData.documentHeading)
                      //     },
                      //   ],
                      // },
                    },
                    {
                      type: 'upload',
                      name: 'file',
                      relationTo: 'document',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    //  Investor Communication
    {
      name: 'investorCommunication',
      type: 'group',
      label: 'Investor Communication Section',
      fields: [
        {
          name: 'investorCommunicationHeading',
          type: 'text',
          label: 'Investor Communication Section Heading',
        },
        {
          name: 'investorCommunicationList',
          type: 'array',
          label: 'Investor Communication List',
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'CommunicationHeading',
              label: 'Communication Heading',
              type: 'text',
            },
            {
              name: 'communicationDocuments',
              label: 'Communication Documents',
              type: 'array',
              admin: {
                initCollapsed: true,
              },
              fields: [
                {
                  name: 'reportYear',
                  label: 'Report Year',
                  type: 'relationship',
                  relationTo: 'year',
                },
                //  Upload Documents & Document Heading
                {
                  name: 'documents',
                  type: 'array',
                  label: 'Events Documents',
                  admin: {
                    initCollapsed: true,
                  },
                  fields: [
                    // {
                    //   type: 'richText',
                    //   name: 'documentHeading',
                    //   label: 'Document Heading',
                    //   editor: lexicalEditor({
                    //     features: () => [BoldFeature(), FixedToolbarFeature()],
                    //   }),
                    // },
                    {
                      type: 'text',
                      name: 'documentHeadings',
                      label: 'Document Heading',
                      required: true,
                      // hooks: {
                      //   beforeChange: [
                      //     ({ siblingData }) => {
                      //       return extractLexicalText(siblingData.documentHeading)
                      //     },
                      //   ],
                      // },
                    },
                    {
                      type: 'upload',
                      name: 'file',
                      label: 'Upload File',
                      relationTo: 'document',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    //  Forms For Physical Shareholders
    {
      type: 'group',
      name: 'physicalShareholders',
      label: 'Form For Physical Shareholders Section',
      fields: [
        {
          type: 'text',
          name: 'physicalShareholdersHeading',
          label: 'Enter Heading For Physical Share Holder Section',
        },
        {
          name: 'physicalShareholdersDocuments',
          type: 'array',
          label: 'Form For Physical Shareholders Documents',
          admin: {
            initCollapsed: true,
          },
          fields: [
            // {
            //   type: 'richText',
            //   name: 'documentHeading',
            //   label: 'Document Heading',
            //   editor: lexicalEditor({
            //     features: () => [BoldFeature(), FixedToolbarFeature()],
            //   }),
            // },
            {
              type: 'text',
              name: 'documentHeadings',
              label: 'Document Heading',
              required: true,
              // admin: {
              //   hidden: false,
              // },
              // hooks: {
              //   beforeChange: [
              //     ({ siblingData }) => {
              //       return extractLexicalText(siblingData.documentHeading)
              //     },
              //   ],
              // },
            },
            {
              type: 'upload',
              name: 'file',
              label: 'Upload File',
              relationTo: 'document',
            },
          ],
        },
      ],
    },

    //  Others Section
    {
      type: 'group',
      name: 'others',
      label: 'Others Section',
      fields: [
        {
          type: 'text',
          name: 'othersHeading',
          label: 'Enter Heading For Others Section',
        },
        {
          name: 'othersDocuments',
          type: 'array',
          label: 'Others Documents',
          admin: {
            initCollapsed: true,
          },
          fields: [
            // {
            //   type: 'richText',
            //   name: 'documentHeading',
            //   label: 'Document Heading',
            //   editor: lexicalEditor({
            //     features: () => [BoldFeature(), FixedToolbarFeature()],
            //   }),
            // },
            {
              type: 'text',
              name: 'documentHeadings',
              label: 'Document Heading',
              required: true,
              // admin: {
              //   hidden: false,
              // },
              // hooks: {
              //   beforeChange: [
              //     ({ siblingData }) => {
              //       return extractLexicalText(siblingData.documentHeading)
              //     },
              //   ],
              // },
            },
            {
              type: 'upload',
              name: 'file',
              label: 'Upload File',
              relationTo: 'document',
            },
          ],
        },
      ],
    },

    //  Transfer of Shares To IEPF
    {
      type: 'group',
      name: 'transfer',
      label: 'Transfer of Shares To IEPF Section',
      fields: [
        {
          type: 'text',
          name: 'transferHeading',
          label: 'Enter Heading For Transfer of Shares To IEPF Section',
        },
        {
          name: 'transferDocuments',
          type: 'array',
          label: 'Transfer of Shares To IEPF Documents',
          admin: {
            initCollapsed: true,
          },
          fields: [
            // {
            //   type: 'richText',
            //   name: 'documentHeading',
            //   label: 'Document Heading',
            //   editor: lexicalEditor({
            //     features: () => [BoldFeature(), FixedToolbarFeature()],
            //   }),
            // },
            {
              type: 'text',
              name: 'documentHeadings',
              label: 'Document Heading',
              required: true,
              // admin: {
              //   hidden: false,
              // },
              // hooks: {
              //   beforeChange: [
              //     ({ siblingData }) => {
              //       return extractLexicalText(siblingData.documentHeading)
              //     },
              //   ],
              // },
            },
            {
              type: 'upload',
              name: 'file',
              label: 'Upload File',
              relationTo: 'document',
            },
          ],
        },
      ],
    },

    //  Search Keywords
    {
      type: 'textarea',
      name: 'keywords',
      label: 'Enter Keywords For Search Keywords',
    },

    //  Publish Status (Hidden)
    {
      type: 'select',
      name: 'published',
      label: 'Page Status',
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
        description: 'Only one page can be published at a time.',
      },
    },

    //  Publish Button UI
    {
      type: 'ui',
      name: 'publishControl',
      label: 'Publish Page',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/Publish/InvestorsInformationPagePublishButton.tsx',
        },
      },
    },

    //  Back Button UI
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
