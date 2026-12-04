import type { CollectionConfig } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const TalentPages: CollectionConfig = {
  slug: 'talentPage',
  admin: {
    defaultColumns: ['published', 'id'],
    group: 'Pages',
  },
   access: {
    create: Createpermission({ collection: 'talentPage' }),
    read: Readpermission({ collection: 'talentPage' }),
    update: Updatepermission({ collection: 'talentPage' }),
    delete: Deletepermission({ collection: 'talentPage' }),
  },
  endpoints: [
    {
      path: '/live',
      method: 'get',
      handler: async () => {
        const localPayload = await getPayload({ config })
        const documents = await localPayload.find({
          collection: 'talentPage',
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
          collection: 'talentPage',
          limit: 1,
        })

        if (allDocs.totalDocs === 0) {
          data.published = 'published'
          return data
        }

        if (data.published === 'published') {
          const existingPublished = await payload.find({
            collection: 'talentPage',
            where: {
              published: { equals: 'published' },
            },
            depth: 0,
          })

          for (const doc of existingPublished.docs) {
            if (operation === 'create' || operation === 'update') {
              await payload.update({
                collection: 'talentPage',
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
    // Hero Section
    {
      type: 'group',
      label: 'Hero Section',
      name: 'heroSection',
      fields: [
        {
          type: 'text',
          name: 'headingOne',
          label: 'Enter Content For H1 Heading',
        },
        {
          type: 'text',
          name: 'primaryHeading',
          label: 'Primary Heading',
          // required: true,
        },
        {
          type: 'text',
          name: 'secondaryHeading',
          label: 'Secondary Heading',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'backgroundImage',
          label: 'Background Image',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'backgroundImageMobile',
          label: 'Background Image For Mobile',
          // required: true,
        },
      ],
    },

    // Ambition Section
    {
      type: 'group',
      name: 'ambitionSection',
      label: 'Ambition Section',
      fields: [
        {
          type: 'text',
          name: 'headingOne',
          label: 'Heading One',
        },
        {
          type: 'text',
          name: 'headingTwo',
          label: 'Heading Two',
        },
        {
          type: 'text',
          name: 'description',
          label: 'Description',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'backgroundImage',
          label: 'Background Image',
        },
        {
          name: 'buttonText',
          type: 'text',
          label: 'Button Text',
        },
        {
          name: 'buttonUrl',
          type: 'text',
          label: 'Target Section ID',
          admin: {
            description: 'Enter the section ID to which the button should scroll on click.',
          },
        },
      ],
    },

    // Life At Eveready Section
    {
      type: 'group',
      label: 'Life at Eveready Section',
      name: 'lifeAtEvereadySection',
      // required: true,
      fields: [
        {
          type: 'text',
          label: 'Section Heading Part One',
          name: 'lifeSectionHeadingOne',
          // required: true,
        },
        {
          type: 'text',
          label: 'Section Heading Part Two',
          name: 'lifeSectionHeadingTwo',
          // required: true,
        },

        {
          type: 'text',
          label: 'Overlay Text on Video',
          name: 'videoOverlayText',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Background Video',
          name: 'backgroundVideo',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Video Thumbnail Image Desktop',
          name: 'videoThumbnail',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          label: 'Video Thumbnail Image Mobile',
          name: 'videoThumbnailMobile',
          // required: true,
        },
        {
          type: 'array',
          label: 'Highlight Points',
          name: 'highlightPoints',
          fields: [
            {
              name: 'pointHeading',
              label: 'Point Heading',
              // required: true,
              type: 'text',
            },
            {
              type: 'text',
              label: 'Point Description',
              name: 'pointDescription',
              // required: true,
            },
            {
              type: 'upload',
              relationTo: 'media',
              name: 'pointBackgroundImage',
              label: 'Point Background Image',
              // required: true,
            },
            {
              type: 'checkbox',
              name: 'pointIsInternalLink',
              label: 'Is the Link Internal?',
              // required: true,
            },
            {
              type: 'text',
              name: 'pointButtonText',
              label: 'Button Text',
              // required: true,
            },
            {
              type: 'text',
              name: 'pointButtonLink',
              label: 'Button Link URL/Path',
              validate: (
                value: string | string[] | null | undefined,
                { siblingData }: { siblingData?: any },
              ): string | true => {
                const isInternal = siblingData?.pointIsInternalLink
                const link = siblingData?.pointButtonLink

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
              // required: true,
            },
          ],
        },
      ],
    },

    // Benefits Section
    {
      type: 'group',
      label: 'Investing in Our People Section',
      name: 'investingInPeopleSection',
      fields: [
        {
          type: 'text',
          label: 'Section Heading',
          name: 'sectionHeading',
          // required: true,
        },
        {
          type: 'text',
          label: 'Section Description',
          name: 'sectionDescription',
          // required: true,
        },
        {
          type: 'upload',
          relationTo: 'media',
          label: 'Section BackGround Image',
          name: 'sectionBgImage',
          // required: true,
        },
        {
          type: 'upload',
          label: 'Section Mobile BackGround Image',
          relationTo: 'media',
          name: 'sectionMobileBgImage',
        },
        {
          type: 'text',
          name: 'note',
          label: 'Enter Note For Benefit Section',
        },
        {
          type: 'array',
          name: 'benefitItems',
          label: 'List of Benefits',
          // required: true,
          fields: [
            {
              type: 'text',
              label: 'Benefit Title',
              name: 'benefitTitle',
              // required: true,
            },
            {
              type: 'text',
              label: 'Benefit Description',
              name: 'benefitDescription',
              // required: true,
            },
          ],
        },
      ],
    },

    // Career Path Section
    {
      name: 'careerPathSection',
      label: 'Career Path Section',
      type: 'group',
      fields: [
        {
          type: 'text',
          name: 'sectionHeading',
          label: 'Section Heading',
        },
        {
          type: 'text',
          name: 'sectionSubheading',
          label: 'Section Subheading',
        },
        {
          type: 'array',
          name: 'careerPaths',
          label: 'Career Paths',
          fields: [
            {
              type: 'text',
              name: 'title',
              label: 'Path Title',
            },
            {
              type: 'text',
              name: 'description',
              label: 'Path Description',
            },
            {
              type: 'upload',
              relationTo: 'bannerMedia',
              name: 'backgroundImage',
              label: 'Background Image',
              required: true,
            },
            {
              type: 'text',
              name: 'primaryButtonText',
              label: 'Primary Button Text',
            },
            {
              type: 'text',
              name: 'primaryButtonLink',
              label: 'Target Section ID',
              admin: {
                description: 'Enter the section ID to which the button should scroll on click.',
              },
            },
            {
              type: 'checkbox',
              name: 'enableGalleryButton',
              label: 'Enable Gallery Button',
            },
            {
              type: 'array',
              name: 'gallery',
              label: 'Gallery Images/Videos',
              admin: {
                condition: (_, siblingData) => {
                  return !!siblingData?.enableGalleryButton
                },
              },
              fields: [
                {
                  type: 'upload',
                  relationTo: 'bannerMedia',
                  name: 'mediaFile',
                  label: 'Image/Video',
                },
                {
                  type: 'upload',
                  relationTo: 'bannerMedia',
                  name: 'thumbnail',
                  label: 'Thumbnail Image',
                },
              ],
            },
          ],
        },
      ],
    },

    // Join Us Section
    {
      type: 'group',
      name: 'joinUsRoles',
      label: 'Join Us - Roles Section',
      fields: [
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'desktopBackground',
          label: 'Background Image (Desktop)',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'mobileBackground',
          label: 'Background Image (Mobile)',
        },
        {
          type: 'array',
          name: 'roleItems',
          label: 'Role Highlights',
          fields: [
            {
              type: 'text',
              name: 'title',
              label: 'Role Title / Image Heading',
            },
            {
              type: 'upload',
              relationTo: 'iconMedia',
              name: 'icon',
              label: 'Role Icon',
            },
            {
              type: 'text',
              name: 'headingPrimary',
              label: 'Primary Heading',
            },
            {
              type: 'text',
              name: 'headingSecondary',
              label: 'Secondary Heading',
            },
            {
              type: 'text',
              name: 'description',
              label: 'Description',
            },
            {
              type: 'text',
              name: 'ctaText',
              label: 'Button Text (CTA)',
            },
            {
              type: 'text',
              name: 'ctaTargetId',
              label: 'Target Section ID',
              admin: {
                description: 'ID of the section to scroll to when button is clicked.',
              },
            },
          ],
        },
      ],
    },

    // Testimonial
    {
      type: 'group',
      name: 'testimonials',
      label: 'Testimonials',
      fields: [
        {
          type: 'text',
          name: 'testimonialHeading',
          label: 'Testimonial Heading',
        },
        {
          type: 'array',
          name: 'selectedTestimonial',
          label: 'Select Testimonial',
          fields: [
            {
              type: 'relationship',
              admin: {
                appearance: 'drawer',
              },
              name: 'testimonialslist',
              label: 'Select Testimonial You Wish To Display',
              relationTo: 'testimonial',
            },
          ],
        },
      ],
    },

    // Form Section
    {
      type: 'group',
      name: 'contactFormSection',
      label: 'Contact Form Section',
      fields: [
        {
          type: 'text',
          name: 'formAnchorId',
          label: 'Form Anchor ID',
          admin: {
            description:
              'Provide a unique ID for this form to enable smooth scrolling or direct linking.',
          },
        },
        {
          type: 'text',
          name: 'heading',
          label: 'Form Heading',
        },
        {
          type: 'text',
          name: 'description',
          label: 'Form Description',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'backgroundImage',
          label: 'Form Background Image',
        },
        {
          type: 'upload',
          relationTo: 'bannerMedia',
          name: 'backgroundImageMobile',
          label: 'Form Background Image Mobile',
        },
        {
          type: 'array',
          name: 'states',
          label: 'States to Display in Form',
          fields: [
            {
              type: 'text',
              name: 'stateName',
              label: 'State Name',
            },
          ],
        },
        {
          type: 'array',
          name: 'positions',
          label: 'Job Positions to Display in Form',
          fields: [
            {
              type: 'text',
              name: 'title',
              label: 'Position Title',
            },
          ],
        },
        {
          type: 'array',
          name: 'positionsStates',
          label: 'Job Positions To Display',
          fields: [
            {
              type: 'text',
              name: 'title',
              label: 'Position Title',
            },
            {
              type: 'array',
              name: 'stateLists',
              label: 'Enter List of States',
              fields: [
                {
                  type: 'text',
                  name: 'state',
                  label: 'State Name',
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
      name: 'quickLinksSection',
      label: 'Quick Links Section',
      // required: true,
      fields: [
        {
          type: 'text',
          name: 'quickLinksHeadingOne',
          label: 'Quick Links Heading Part One',
          // required: true,
        },
        {
          type: 'text',
          name: 'quickLinksHeadingTwo',
          label: 'Quick Links Heading Part Two',
          // required: true,
        },
        {
          type: 'text',
          name: 'quickLinksDescription',
          label: 'Quick Links Description',
          // required: true,
        },
        {
          type: 'array',
          name: 'quickLinksList',
          label: 'List of Quick Links',
          fields: [
            {
              type: 'text',
              name: 'linkText',
              label: 'Link Text / Label',
              // required: true,
            },
            {
              type: 'upload',
              relationTo: 'document',
              name: 'linkDocument',
              label: 'Link URL or Path',
              // required: true,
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

    // Check Publish Status
    {
      type: 'select',
      name: 'published',
      label: 'Publication Status',
      // required: true,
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
          Field: 'src/collections/Buttons/Publish/TalentpagePublishButton.tsx',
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
