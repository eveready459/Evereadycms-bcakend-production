'use client'

import { useDocumentInfo, Button } from '@payloadcms/ui'
import type { UIFieldClientComponent, UIFieldClientProps } from 'payload'
import { useEffect, useState } from 'react'

const DailyCarryPagePublishButton: UIFieldClientComponent = (
  _props: UIFieldClientProps,
) => {
  const { id, initialData } = useDocumentInfo()
  const [status, setStatus] = useState<'published' | 'draft' | null>(null)

  useEffect(() => {
    if (initialData?.published) {
      setStatus(initialData.published as 'published' | 'draft')
    }
  }, [initialData])

  const updatePublishedStatus = async (
    publishedValue: 'published' | 'draft',
  ) => {
    if (!id) return

    try {
      const res = await fetch(`/api/dailyCarryPage/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ published: publishedValue }),
      })

      if (res.ok) {
        window.location.reload()
      } else {
        const error = await res.json()
        alert(`Failed to update: ${error?.message || res.statusText}`)
      }
    } catch {
      alert('An unexpected error occurred.')
    }
  }

  const isSaved = Boolean(id)
  const isPublished = status === 'published'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {isPublished ? (
        <Button
          onClick={() => updatePublishedStatus('draft')}
          disabled={!isSaved}
          buttonStyle="secondary"
        >
          Unpublish
        </Button>
      ) : (
        <Button
          onClick={() => updatePublishedStatus('published')}
          disabled={!isSaved}
        >
          Publish
        </Button>
      )}
    </div>
  )
}

export default DailyCarryPagePublishButton