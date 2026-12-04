import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { BoldFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const InvestorsPage: CollectionConfig = {
  slug: 'investorsPage',
  admin: {
    defaultColumns: ['id', 'published'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'investorsPage' }),
    read: Readpermission({ collection: 'investorsPage' }),
    update: Updatepermission({ collection: 'investorsPage' }),
    delete: Deletepermission({ collection: 'investorsPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'investorsPage',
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
          collection: 'investorsPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'investorsPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || doc.id !== data.id) {
              await payload.update({
                collection: 'investorsPage',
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
    // Hero Banner
    {
      name: 'hero',
      type: 'group',
      label: 'Hero Banner',
      fields: [
        {
          type: 'richText',
          name: 'heading',
          label: 'Main Heading',
          editor: lexicalEditor({
            features: () => [BoldFeature(), FixedToolbarFeature()],
          }),
        },
        {
          type: 'text',
          name: 'subheading',
          label: 'Subheading / Description',
        },
        {
          type: 'upload',
          name: 'video',
          relationTo: 'bannerMedia',
          label: 'Background Video',
        },
        {
          type: 'upload',
          name: 'overlayImage',
          relationTo: 'bannerMedia',
          label: 'Overlay Image',
        },
        {
          type: 'text',
          name: 'stockValuePrimary',
          label: 'Primary Stock Value',
        },
        {
          type: 'text',
          name: 'stockValueSecondary',
          label: 'Secondary Stock Value',
        },
        {
          type: 'upload',
          name: 'animationImage',
          relationTo: 'iconMedia',
          label: 'Animation Image',
        },
        {
          type: 'upload',
          name: 'backgroundImage',
          relationTo: 'bannerMedia',
          label: 'Background Image',
        },
        {
          name: 'isInternal',
          type: 'checkbox',
          label: 'Is this an Internal Menu?',
        },
        {
          type: 'text',
          name: 'buttonText',
          label: 'Enter Text For Button',
        },
        {
          name: 'link',
          type: 'text',
          label: 'URL',
          admin: {
            placeholder: 'Enter URL for the menu item',
          },
          validate: (
            value: string | null | undefined,
            { siblingData }: { siblingData?: any },
          ): string | true => {
            const isInternal = siblingData?.isInternal

            if (!value) {
              return true // allow empty, remove if required
            }

            if (isInternal) {
              if (!value.startsWith('/')) {
                return 'Internal links must start with a forward slash (e.g., /about-us)'
              }
            } else {
              const isValid = /^https:\/\/.+/.test(value)
              if (!isValid) {
                return 'External URLs must start with https://'
              }
            }

            return true
          },
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'desktop',
          label: 'Upload Desktop Image',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'mobile',
          label: 'Upload Mobile Image',
        },
      ],
    },

    // Financila Information
    {
      name: 'financialStatus',
      type: 'group',
      label: 'Financial Status Section',
      fields: [
        {
          name: 'financialHeading',
          label: 'Financial Section Heading',
          type: 'text',
        },
        {
          name: 'tab1Name',
          label: 'Tab 1 Name',
          type: 'text',
        },
        {
          type: 'relationship',
          relationTo: 'investorFinancialReports',
          hasMany: true,
          name: 'financialReportDownload',
          label: 'Select Year Whose Financial Report Should Be Availabe For Download',
          admin: {
            appearance: 'drawer',
          },
        },
        {
          name: 'tab2Name',
          label: 'Tab 2 Name',
          type: 'text',
        },
        {
          name: 'tab2Heading',
          label: 'Tab 2 Heading',
          type: 'text',
        },
        {
          name: 'tab2Reports',
          label: 'Tab 2 Reports (Annual Reports)',
          type: 'relationship',
          relationTo: 'investorAnnualReports',
          hasMany: true,
          admin: {
            appearance: 'drawer',
          },
        },
        {
          name: 'tab2SubsidiaryCompanies',
          type: 'group',
          label: 'Subsidiary Companies Section',
          fields: [
            {
              type: 'text',
              name: 'subsidiaryCompaniesHeading',
              label: 'Subsidiary Companies Heading',
            },
            {
              type: 'relationship',
              relationTo: 'investorSubsidiaryAccounts',
              name: 'subsidiaryCompanyDocuments',
              label: 'Subsidiary Company Documents',
              hasMany: true,
              admin: {
                appearance: 'drawer',
              },
              filterOptions: {
                status: { equals: 'ACTIVE' },
              },
            },
          ],
        },
        {
          name: 'tab2AssociateAccounts',
          type: 'group',
          label: 'Associate Accounts Section',
          fields: [
            {
              type: 'text',
              name: 'associateAccountsHeading',
              label: 'Associate Accounts Heading',
            },
            {
              type: 'relationship',
              relationTo: 'investorAssociatesAccounts',
              name: 'associateAccountDocuments',
              label: 'Associate Account Documents',
              hasMany: true,
              admin: {
                appearance: 'drawer',
              },
              filterOptions: {
                status: { equals: 'ACTIVE' },
              },
            },
          ],
        },
        {
          name: 'tab3Name',
          label: 'Tab 3 Name',
          type: 'text',
        },
        {
          name: 'tab3Heading',
          label: 'Tab 3 Heading',
          type: 'text',
        },
        {
          name: 'tab3Reports',
          label: 'Tab 3 Reports (Presentations)',
          type: 'relationship',
          relationTo: 'investorPresentations',
          hasMany: true,
          admin: {
            appearance: 'drawer',
          },
        },
      ],
    },

    // Shaping Future
    {
      type: 'group',
      name: 'future',
      label: 'Shaping the Future Section',
      fields: [
        {
          type: 'text',
          name: 'headingPartOne',
          label: 'Heading (Part One)',
        },
        {
          type: 'text',
          name: 'headingPartTwo',
          label: 'Heading (Part Two)',
        },
        {
          type: 'text',
          name: 'subHeadingPartOne',
          label: 'Subheading (Part One)',
        },
        {
          type: 'text',
          name: 'subHeadingPartTwo',
          label: 'Subheading (Part Two)',
        },
        {
          type: 'text',
          name: 'description',
          label: 'Section Description',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'sideImage',
          label: 'Side Image',
        },
        {
          type: 'upload',
          relationTo: 'iconMedia',
          name: 'sideImageAnimation',
          label: 'Side Image Animation',
        },
        {
          type: 'array',
          name: 'stats',
          label: 'Key Stats',
          fields: [
            {
              type: 'text',
              name: 'value',
              label: 'Stat Value',
            },
            {
              type: 'richText',
              name: 'text',
              label: 'Stat Description',
              editor: lexicalEditor({
                features: () => [FixedToolbarFeature()],
              }),
            },
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'video',
              label: 'Background Video',
            },
          ],
        },
        {
          type: 'text',
          name: 'disclaimer',
          label: 'Enter Disclaimer',
        },
      ],
    },

    // Investors Info

    {
      type: 'group',
      name: 'investorInfo',
      label: 'Investor Info Section',
      fields: [
        {
          type: 'text',
          name: 'heading',
          label: 'Heading',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Plese Upload BackGround Image',
          name: 'infoBgImage',
          filterOptions: {
            mimeType: { contains: 'image' },
          },
        },
        {
          type: 'array',
          name: 'points',
          label: 'Points',
          fields: [
            {
              type: 'text',
              name: 'heading',
              label: 'Heading',
            },
            {
              type: 'text',
              name: 'headingLinkPath',
              label: 'Link URL or Internal Path',
              validate: (
                value: string | string[] | null | undefined,
                { siblingData }: { siblingData?: any },
              ): string | true => {
                const link = siblingData?.headingLinkPath
                if (typeof link !== 'string' || !link.startsWith('/')) {
                  return 'Internal links must start with a forward slash (e.g., /about-us)'
                }
                return true
              },
            },
            {
              type: 'array',
              name: 'subPoints',
              label: 'Sub Points',
              fields: [
                {
                  type: 'text',
                  name: 'heading',
                  label: 'Heading',
                },
                {
                  type: 'text',
                  name: 'url',
                  label: 'URL',
                },
              ],
            },
          ],
        },
      ],
    },

    // Investor Meet/Call
    {
      type: 'group',
      name: 'investorMeet',
      label: 'Investor Meet / Call Section',
      fields: [
        {
          type: 'text',
          name: 'meetSectionHeading',
          label: 'Investor Meet Section Heading',
        },
        {
          type: 'relationship',
          relationTo: 'investorsMeet',
          name: 'investorsMeetDocuments',
          label: 'Select Investor Meet Documents To Display For Different Financial Years',
          hasMany: true,
          admin: {
            appearance: 'drawer',
          },
        },
      ],
    },

    // Investor Contact
    {
      type: 'group',
      name: 'investorContact',
      label: 'Investor Contact Section',
      fields: [
        {
          type: 'text',
          name: 'sectionHeading',
          label: 'Main Section Heading',
        },
        {
          type: 'array',
          name: 'contactsTypeOne',
          label: 'Contacts Type One',
          fields: [
            {
              type: 'group',
              name: 'contactType',
              label: 'Enter Contact Details For Investor Contact Type One',
              fields: [
                {
                  name: 'contactName',
                  label: 'Contact Person / Title',
                  type: 'richText',
                  required: true,
                  editor: lexicalEditor({
                    features: () => [BoldFeature(), FixedToolbarFeature()],
                  }),
                },
                {
                  name: 'name',
                  label: 'Company / Person Name',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'designation',
                  label: 'Job Title / Designation',
                  type: 'richText',
                  editor: lexicalEditor({
                    features: () => [BoldFeature(), FixedToolbarFeature()],
                  }),
                },
                {
                  name: 'subHeading',
                  type: 'text',
                  label: 'Contact Section Subheading',
                },

                // Address
                {
                  type: 'upload',
                  relationTo: 'iconMedia',
                  name: 'addressIcon',
                  label: 'Address Icon',
                },
                {
                  name: 'address',
                  label: 'Office Address',
                  type: 'textarea',
                  required: true,
                },

                // Phone
                {
                  type: 'upload',
                  relationTo: 'iconMedia',
                  name: 'phoneIcon',
                  label: 'Phone Icon',
                },
                {
                  name: 'phone',
                  label: 'Phone Number',
                  type: 'text',
                  required: true,
                },

                // Fax
                {
                  type: 'upload',
                  relationTo: 'iconMedia',
                  name: 'faxIcon',
                  label: 'Fax Icon',
                },
                {
                  name: 'fax',
                  label: 'Fax Number',
                  type: 'text',
                  required: true,
                },

                // Email
                {
                  type: 'upload',
                  relationTo: 'iconMedia',
                  name: 'emailIcon',
                  label: 'Email Icon',
                },
                {
                  type: 'array',
                  name: 'emailList',
                  label: 'Enter Emails',
                  fields: [
                    {
                      name: 'email',
                      label: 'Email Address',
                      type: 'email',
                      required: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'array',
          name: 'contactsTypeTwo',
          label: 'Contacts Type Two',
          fields: [
            {
              type: 'group',
              name: 'contactTypeTwo',
              label: 'Enter Contact Details For Investor Contact Type Two ',
              fields: [
                {
                  name: 'contactName',
                  label: 'Contact Person / Title',
                  type: 'richText',
                  required: true,
                  editor: lexicalEditor({
                    features: () => [BoldFeature(), FixedToolbarFeature()],
                  }),
                },
                {
                  type: 'array',
                  name: 'contactInfos',
                  label: 'Enter Different Contact Person Informations',
                  fields: [
                    {
                      name: 'name',
                      label: 'Company / Person Name',
                      type: 'text',
                      required: true,
                    },
                    {
                      name: 'designation',
                      label: 'Job Title / Designation',
                      type: 'richText',
                      editor: lexicalEditor({
                        features: () => [BoldFeature(), FixedToolbarFeature()],
                      }),
                    },
                    {
                      type: 'upload',
                      relationTo: 'iconMedia',
                      name: 'contactEmailIcon',
                      label: 'Email Icon',
                    },
                    {
                      name: 'contactEmail',
                      label: 'Email Address',
                      type: 'email',
                      required: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    // Quick Links Section
    {
      type: 'group',
      name: 'quickLinks',
      label: 'Quick Links',
      fields: [
        {
          type: 'richText',
          name: 'heading',
          label: 'Heading',
          editor: lexicalEditor({
            features: () => [BoldFeature(), FixedToolbarFeature()],
          }),
        },
        {
          type: 'array',
          name: 'links',
          label: 'Links',
          fields: [
            {
              type: 'checkbox',
              name: 'internal',
              label: 'Internal URL?',
            },
            {
              type: 'text',
              name: 'text',
              label: 'Link Text',
            },
            {
              type: 'text',
              name: 'url',
              label: 'URL or Path',
              validate: (
                value: string | string[] | null | undefined,
                { siblingData }: { siblingData?: any },
              ): string | true => {
                const isInternal = siblingData?.internal
                const link = siblingData?.url

                if (isInternal) {
                  if (typeof link !== 'string' || !link.startsWith('/')) {
                    return 'Internal links must start with a forward slash (e.g., /about-us)'
                  }
                } else {
                  const isValid = typeof link === 'string' && /^https:\/\/.+/.test(link)
                  if (!isValid) {
                    return 'External URLs must start with https://'
                  }
                }
                return true
              },
            },
          ],
        },
      ],
    },

    // Search Keywords
    {
      type: 'textarea',
      name: 'keywords',
      label: 'Enter Keywords For Search Keywords',
    },

    // Publish Status (Hidden)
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

    // Publish Button UI
    {
      type: 'ui',
      name: 'publishControl',
      label: 'Publish Page',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/Publish/InvestorsPagePublishButton.tsx',
        },
      },
    },

    // Back Button UI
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
