'use client'
import React, { useRef } from 'react'

export default function MosquitoRacquetLiquidVaporiserBulkUploadButton() {
  const fileRef = useRef<HTMLInputElement | null>(null)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)

    const res = await fetch('/api/mosquitoRacquet-liquidVaporiser-products/bulk-upload', {
      method: 'POST',
      body: formData,
    })

    const data = await res.json()
    alert(data.message)
  }
  const handleDownloadSample = () => {
    // triggers download from public folder
    const link = document.createElement('a')
    link.href = '/api/media/file/mosquito-racquet-liquid-vaporiser-products-bulk-upload.xlsx'
    link.download = 'mosquito-racquet-liquid-vaporiser-products-bulk-upload.xlsx'
    link.click()
  }

  return (
    <div style={{ marginBottom: 20 }}>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        style={{
          padding: '10px 14px',
          background: '#000',
          color: '#fff',
          borderRadius: 6,
          cursor: 'pointer',
          marginRight: '20px',
        }}
      >
        Bulk Upload
      </button>

      <button
        type="button"
        onClick={handleDownloadSample}
        style={{
          padding: '10px 14px',
          background: '#2563eb',
          color: '#fff',
          borderRadius: 6,
          cursor: 'pointer',
        }}
      >
        Download Sample Excel
      </button>

      <input ref={fileRef} type="file" accept=".xlsx,.xls" hidden onChange={handleUpload} />
    </div>
  )
}
