import path from 'path'
import { Buffer } from 'buffer'

export async function uploadImageFromUrl(payload: any, imageUrl: string, alt: string) {
  const res = await fetch(imageUrl)
  if (!res.ok) throw new Error(`Image download failed: ${imageUrl}`)

  const buffer = Buffer.from(await res.arrayBuffer())
  const contentType = res.headers.get('content-type') || 'image/jpeg'
  const fileName = path.basename(new URL(imageUrl).pathname) || `product-${Date.now()}.jpg`
  const media = await payload.create({
    collection: 'productsMedia',
    data: {
      alt: alt || 'Product Image',
    },
    file: {
      data: buffer,
      name: fileName,
      mimetype: contentType,
      size: buffer.length,
    },
  })

  return media.id
}

export const mapSize = (val: any): 'normal' | 'large' | undefined => {
  const v = String(val || '')
    .toLowerCase()
    .trim()
  if (v === 'normal') return 'normal'
  if (v === 'large') return 'large'
  return undefined
}

export const mapTag = (val: any): '' | 'NEW LAUNCH' | 'BEST SELLER' | undefined => {
  const v = String(val || '')
    .toUpperCase()
    .trim()
  if (v === 'NEW LAUNCH') return 'NEW LAUNCH'
  if (v === 'BEST SELLER') return 'BEST SELLER'
  if (v === '' || v === 'NO TAG') return ''
  return undefined
}

export const toCamelCase = (str: string) =>
  str
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+(.)/g, (_, c) => c.toUpperCase())

export const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // remove invalid chars
    .replace(/\s+/g, '-') // spaces to dashes
    .replace(/-+/g, '-') // collapse multiple dashes
}

export const normalize = (val: any) => (val === null || val === undefined ? '' : String(val).trim())

export const toBool = (val: any) => {
  const lower = String(val).toLowerCase()
  return ['true', 'false'].includes(lower) ? lower : val
}

export const fixExcelValue = (cellValue: any) => {
  if (typeof cellValue === 'object' && cellValue?.formula) {
    const normalized = cellValue.formula.toLowerCase().replace('()', '').trim()

    return normalized === 'true' ? true : normalized === 'false' ? false : normalized
  }
  return cellValue
}

export const toNum = (val: any) => (val ? Number(val) : undefined)
