import type { CollectionConfig } from 'payload'
import { Updatepermission } from '@/collections/Buttons/Admin/Permissions/update'
import { Createpermission } from '@/collections/Buttons/Admin/Permissions/create'
import { Deletepermission } from '@/collections/Buttons/Admin/Permissions/delete'

export const Documents: CollectionConfig = {
  slug: 'document',
  admin: {
    group: 'Documents',
  },
  access: {
    create: Createpermission({ collection: 'document' }),
    read: () => true,
    update: Updatepermission({ collection: 'document' }),
    delete: Deletepermission({ collection: 'document' }),
  },
  upload: {
    mimeTypes: [
      // 📘 PDF (All Types)
      'application/pdf', // Standard PDF
      'application/x-pdf', // Legacy/Alternative MIME
      'application/acrobat', // Adobe-specific
      'applications/vnd.pdf', // Vendor-specific typo variant (seen in old systems)
      'text/pdf', // Rare but occasionally used
      'text/x-pdf', // Rare alternative

      // 📄 Word Documents (All Versions)
      'application/msword', // .doc (Word 97–2003)
      'application/vnd.ms-word', // legacy
      'application/vnd.ms-word.document.macroEnabled.12', // .docm (Word macro-enabled)
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/vnd.openxmlformats-officedocument.wordprocessingml.template', // .dotx
      'application/vnd.ms-word.template.macroEnabled.12', // .dotm
      'application/rtf', // .rtf
      'text/rtf',
      'text/plain', // .txt

      // 📊 Excel Spreadsheets (All Versions)
      'application/x-cfb',
      'application/vnd.ms-excel', // .xls (Excel 97–2003)
      'application/msexcel', // legacy variant
      'application/x-msexcel',
      'application/x-ms-excel',
      'application/vnd.ms-excel.sheet.macroEnabled.12', // .xlsm
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.openxmlformats-officedocument.spreadsheetml.template', // .xltx
      'application/vnd.ms-excel.template.macroEnabled.12', // .xltm
      'application/vnd.ms-excel.addin.macroEnabled.12', // .xlam
      'application/vnd.ms-excel.sheet.binary.macroEnabled.12', // .xlsb
      'text/csv', // .csv

      // 🖥️ PowerPoint (optional, keep if needed)
      'application/vnd.ms-powerpoint', // .ppt (PowerPoint 97–2003)
      'application/vnd.ms-powerpoint.presentation.macroEnabled.12', // .pptm
      'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
      'application/vnd.openxmlformats-officedocument.presentationml.template', // .potx
      'application/vnd.ms-powerpoint.template.macroEnabled.12', // .potm
      'application/vnd.ms-powerpoint.addin.macroEnabled.12', // .ppam
      'application/vnd.openxmlformats-officedocument.presentationml.slideshow', // .ppsx

      // 🎧 Audio
      'audio/mpeg', // .mp3
      'audio/wav', // .wav
      'audio/ogg', // .ogg
      'audio/aac', // .aac
      'audio/flac', // .flac

      // 🎞️ Video
      'video/mp4', // .mp4
      'video/quicktime',
      'video/x-m4v',
      'video/ogg', // .ogv
      'video/webm', // .webm
      'video/x-msvideo', // .avi
      'video/quicktime', // .mov
      'video/x-matroska', // .mkv

      // 🖼️ Images
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/svg+xml',
      'image/x-icon',
      'image/gif',
      'image/tiff',
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
}
