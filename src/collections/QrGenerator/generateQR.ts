import QRCode from 'qrcode'

export const generateQR = async ({ data, req }: any) => {
  if (!data.qrValue || !data.page) return data

  // Generate QR as buffer
  const qrBuffer = await QRCode.toBuffer(data.qrValue, {
    width: 300,
    margin: 2,
  })

  // Upload to Media
  const media = await req.payload.create({
    collection: 'media',
    data: {
      alt: `QR for ${data.page}`, // ✅ required field goes here
    },
    file: {
      data: qrBuffer,
      mimetype: 'image/png',
      name: `qr-${data?.page}.png`,
      alt: `qr- ${data.page}` || '',
      size: qrBuffer.length,
    },
  })

  data.qrCode = media.id
  return data
}
