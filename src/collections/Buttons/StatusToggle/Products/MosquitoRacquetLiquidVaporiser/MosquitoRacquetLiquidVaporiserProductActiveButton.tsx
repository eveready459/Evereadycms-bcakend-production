'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import { UIFieldClientComponent, UIFieldClientProps } from 'payload'
import { useEffect, useState } from 'react'

const MosquitoRacquetLiquidVaporiserProductActiveButton: UIFieldClientComponent = (_props: UIFieldClientProps) => {
  const { id, initialData } = useDocumentInfo()
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE' | null>(null)

  useEffect(() => {
    if ( initialData?.status) {
      setStatus(initialData.status)
    }
  }, [initialData])

  
  const handleChange = async (status: boolean) => {
    const value = status === true ? 'ACTIVE' : 'INACTIVE'

    if (!id) return

    try {
      const res = await fetch(`/api/mosquitoRacquet-liquidVaporiser-products/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: value }),
      })

      if (res.ok) {
        setStatus(value) // Update state instead of reload
      } else {
        const error = await res.json()
        console.error('Error updating active status:', error)
        alert(`Failed to update: ${error?.message || res.statusText}`)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('An unexpected error occurred.')
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h4 style={{ margin: 'auto' }}>Status Toggle Button</h4>
      <div className="container">
        <div className="toggle-switch">
          <input
            type="checkbox"
            onChange={(e) => handleChange(e.target.checked)}
            checked={status === 'ACTIVE'}
            className="checkboxes"
            name="status"
            id="status"
          />
          <label className="label" htmlFor={'status'}>
            <span className="inner" />
            <span className="switch" />
          </label>
        </div>
      </div>
    </div>
  )
}

export default MosquitoRacquetLiquidVaporiserProductActiveButton
