import type { CollectionConfig } from 'payload'
import {
  EXPERIMENTAL_TableFeature,
  FixedToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Readpermission } from '@/collections/Buttons/Admin/Permissions/read'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const BlogsPages: CollectionConfig = {
  slug: 'blogsPage',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['basicDetails.publishedDate', 'title'],
    group: 'Pages',
  },
  access: {
    create: Createpermission({ collection: 'blogsPage' }),
    read: Readpermission({ collection: 'blogsPage' }),
    update: Updatepermission({ collection: 'blogsPage' }),
    delete: Deletepermission({ collection: 'blogsPage' }),
  },
  endpoints: [
    {
      path: '/list',
      method: 'get',
      handler: async (req) => {
        const documents = await req.payload.find({
          collection: 'blogsPage',
          depth: 2,
          limit: 5,
          sort: '-publishedDate',
        })
        return Response.json({
          data: documents.docs,
        })
      },
    },
    {
      path: '/listall',
      method: 'get',
      handler: async (req) => {
        const documents = await req.payload.find({
          collection: 'blogsPage',
          depth: 2,
          limit: 0,
          sort: '-publishedDate',
        })
        return Response.json({
          data: documents.docs,
        })
      },
    },
    {
      path: '/list-category',
      method: 'get',
      handler: async (req) => {
        try {
          const { category, search, page = 1 } = req.query

          /* ---------------- BLOG FILTER ---------------- */
          const where: Record<string, any> = {
            status: { equals: 'published' },
          }

          if (typeof search === 'string' && search.trim()) {
            where.title = {
              like: search.trim(),
            }
          }

          if (category) {
            where.productCategory = {
              in: (category as string).split(','),
            }
          }

          /* ---------------- GET BLOGS ---------------- */
          const categoryBlogs = await req.payload.find({
            collection: 'blogsPage',
            where,
            page: Number(page),
            limit: 6,
            depth: 2,
            sort: '-publishedDate',
          })

          /* ---------------- GET USED CATEGORY IDS ONLY ---------------- */
          const usedCategoriesAgg = await req.payload.db.collections.blogsPage.aggregate([
            { $match: { status: 'published' } },

            // if productCategory is relationship array use unwind
            { $unwind: '$productCategory' },

            {
              $group: {
                _id: '$productCategory',
              },
            },
          ])

          const categoryIds = usedCategoriesAgg.map((item: any) => item._id).filter(Boolean)

          /* ---------------- FETCH ONLY CATEGORIES HAVING BLOGS ---------------- */
          const categoryList = await req.payload.find({
            collection: 'productTypes',
            where: {
              id: {
                in: categoryIds,
              },
            },
            depth: 2,
          })

          /* ---------------- RESPONSE ---------------- */
          return Response.json({
            data: {
              category: categoryList.docs,
              categoryBlogs: categoryBlogs.docs,
              hasNextPage: categoryBlogs.hasNextPage,
            },
          })
        } catch (error) {
          console.error('Category Blog List Error:', error)

          return Response.json({
            error: 'Internal Server Error',
          })
        }
      },
    },
    {
      path: '/by-title',
      method: 'get',
      handler: async (req) => {
        try {
          const { title } = req.query

          if (!title) {
            return Response.json({ error: 'Title query parameter is required' }, { status: 400 })
          }

          const blog = await req.payload.find({
            collection: 'blogsPage',
            depth: 2,
            limit: 1,
            where: {
              slug: {
                equals: title,
              },
            },
          })

          if (!blog.docs.length) {
            return Response.json({ error: 'Blog not found' }, { status: 404 })
          }

          const blogDoc = blog.docs[0]

          const blogContent = blogDoc.content ? convertLexicalToHTML({ data: blogDoc.content }) : ''

          const allBlogs = await req.payload.find({
            collection: 'blogsPage',
            depth: 1,
            where: {
              status: { equals: 'published' },
            },
            limit: 1000,
          })

          const categoryList = await req.payload.find({
            collection: 'productTypes',
            depth: 2,
          })

          const yearMap: Record<string, any[]> = {}

          allBlogs.docs.forEach((doc) => {
            if (!doc.publishedDate) return

            const year = new Date(doc.publishedDate).getFullYear().toString()

            if (!yearMap[year]) yearMap[year] = []

            if (yearMap[year].length < 4) {
              yearMap[year].push(doc)
            }
          })

          const yearList = Object.keys(yearMap)
            .sort((a, b) => Number(b) - Number(a))
            .map((year) => ({
              year,
              blogs: yearMap[year],
            }))

          return Response.json(
            {
              data: {
                blog: {
                  title: blogDoc.title,
                  slug: blogDoc.slug,
                  description: blogDoc.description,
                  content: blogContent,
                  status: blogDoc.status,
                  bannerImage: blogDoc.bannerImage,
                  publishedDate: blogDoc.publishedDate,
                  productCategory: blogDoc.productCategory,
                },
                categories: categoryList.docs,
                publishedYears: yearList,
              },
            },
            { status: 200 },
          )
        } catch (error) {
          console.error('Fetch Blog Error:', error)

          return Response.json({ error: 'Internal Server Error' }, { status: 500 })
        }
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const now = new Date()

        /* ✅ AUTO GENERATE SLUG FROM TITLE */
        if (data.title) {
          const generatedSlug = data.title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, '') // ✅ remove special characters
            .replace(/\s+/g, '-') // ✅ replace spaces with "-"
            .replace(/-+/g, '-') // ✅ remove multiple dashes

          data.slug = generatedSlug
        }

        /* -------- SAVE AS DRAFT -------- */
        if (data.status === 'draft') {
          if (!originalDoc?.draftDate) {
            data.draftDate = now
          }
          data.publishedDate = null
        }

        /* -------- PUBLISH -------- */
        if (data.status === 'published') {
          if (!data.draftDate) {
            data.draftDate = now
          }

          if (!originalDoc?.publishedDate) {
            data.publishedDate = now
          }
        }

        return data
      },
    ],
  },
  fields: [
    /* ---------------- TITLE ---------------- */
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Enter Title for Blog',
      validate: (value: any) => {
        if (!value) return 'Title is required'
        if (value.length < 5) return 'Title must be at least 5 characters'
        if (value.length > 120) return 'Title max 120 characters'
        return true
      },
    },

    /* ---------------- Description ---------------- */
    {
      name: 'description',
      type: 'text',
      required: true,
      label: 'Enter Short Description of Blog',
    },

    /* ---------------- PRODUCT CATEGORY ---------------- */
    {
      name: 'productCategory',
      type: 'relationship',
      relationTo: 'productTypes',
      label: 'Select Product Category',
      required: true,
      validate: (value: any) => {
        if (!value) return 'Product category is required'
        return true
      },
    },

    /* ---------------- BANNER IMAGE ---------------- */
    {
      name: 'bannerImage',
      type: 'upload',
      relationTo: 'media',
      required: true,
      validate: (value: any) => {
        if (!value) return 'Banner image is required'
        return true
      },
    },

    /* ---------------- CONTENT (HTML) ---------------- */
    {
      name: 'content',
      type: 'richText',
      required: true,
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [
          ...defaultFeatures,
          EXPERIMENTAL_TableFeature(),
          FixedToolbarFeature(),
        ],
      }),
      validate: (value: any) => {
        if (!value || value.length === 0) {
          return 'Content cannot be empty'
        }
        return true
      },
    },

    /* ---------------- SLUG ---------------- */
    {
      name: 'slug',
      type: 'text',
      unique: true,
      required: true,
      index: true,
      admin: {
        readOnly: true,
        description: 'Auto-generated from Title',
      },
    },

    /* ---------------- STATUS (BUTTON BASED) ---------------- */
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      validate: (value: string | null | undefined) => {
        if (!value || !['draft', 'published'].includes(value)) {
          return 'Invalid status'
        }
        return true
      },
      admin: {
        position: 'sidebar',
      },
    },

    /* ---------------- DRAFT DATE (SYSTEM CONTROLLED) ---------------- */
    {
      name: 'draftDate',
      type: 'date',
      admin: {
        position: 'sidebar',
        // readOnly: true,
      },
    },

    /* ---------------- PUBLISHED DATE (SYSTEM CONTROLLED) ---------------- */
    {
      name: 'publishedDate',
      type: 'date',
      admin: {
        position: 'sidebar',
        // readOnly: true,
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
