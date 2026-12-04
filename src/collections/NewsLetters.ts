import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const Newsletters: CollectionConfig = {
  slug: 'newsletters',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'status'],
    group: 'NewsLetter',
  },
  access: {
    create: Createpermission({ collection: 'newsletters' }),
    read: Readpermission({ collection: 'newsletters' }),
    update: Updatepermission({ collection: 'newsletters' }),
    delete: Deletepermission({ collection: 'newsletters' }),
  },
  endpoints: [
    {
      path: '/add',
      method: 'post',
      handler: async (req) => {
        try {
          let data

          // Payload cloud support & native Express
          if (typeof req.json === 'function') {
            data = await req.json()
          } else if (req.body) {
            data = req.body
          } else {
            throw new APIError('Invalid request format', 400)
          }

          // Basic email check (custom validation example)
          if (!data?.email) {
            throw new APIError('Email is required to subscribe', 422)
          }

          // Create in newsletters collection
          const restult = await req.payload.create({
            collection: 'newsletters',
            data,
          })

          return Response.json({
            message: 'Successfully subscribed to the newsletter.',
            status: true,
          })
        } catch (err: any) {
          let message = 'You have already subscribed to our newsletter.'
          let statusCode = 500

          // Handle PayloadCMS validation errors
          if (err?.name === 'ValidationError' && err?.data?.errors?.length > 0) {
            const fieldErrors = err.data.errors

            const emailError = fieldErrors.find(
              (e: any) =>
                e?.message?.toLowerCase().includes('email') &&
                e?.message?.toLowerCase().includes('unique'),
            )

            if (emailError) {
              message = 'You have already subscribed to our newsletter.'
              statusCode = 409
            } else {
              message = fieldErrors[0].message
              statusCode = 400
            }
          }

          // Specific known error
          if (err.message === 'Please enter a valid email address.') {
            message = err.message
            statusCode = 422
          }
          return Response.json(
            {
              message,
              status: false,
            },
            { status: statusCode },
          )
        }
      },
    },
  ],
  fields: [
    {
      name: 'email',
      type: 'email',
      label: 'Email ID',
      unique: true,
    },
    {
      name: 'status',
      type: 'text',
      defaultValue: 'ACTIVE',
      admin: {
        hidden: true,
      },
    },
    {
      type: 'ui',
      name: 'IsActiveUI',
      admin: {
        position: 'sidebar',
        components: {
          Field: 'src/collections/Buttons/StatusToggle/NewsletterActiveButton.tsx',
        },
      },
    },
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
