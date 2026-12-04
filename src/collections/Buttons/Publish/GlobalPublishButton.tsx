'use client'

import { useDocumentInfo, Button } from '@payloadcms/ui'
import { UIFieldClientComponent, UIFieldClientProps } from 'payload'
import { useEffect, useState } from 'react'

const PublishButton: UIFieldClientComponent = (props: UIFieldClientProps) => {
  const { id, initialData } = useDocumentInfo()
  const [status, setStatus] = useState<'published' | 'draft' | null>(null)

  useEffect(() => {
    if (initialData?.published) {
      setStatus(initialData.published)
    }
  }, [initialData])

  const updatePublishedStatus = async (publishedValue: 'published' | 'draft') => {
    if (!id) return

    try {
      const res = await fetch(`/api/global-settings/${id}`, {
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
        console.error('Error updating publication status:', error)
        alert(`Failed to update: ${error?.message || res.statusText}`)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('An unexpected error occurred.')
    }
  }

  const isSaved = !!id
  const isPublished = status === 'published'
  const isDraft = status === 'draft'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h4>Global Setting Actions</h4>
      {status === 'draft' ? (
        <Button
          onClick={() => updatePublishedStatus('published')}
          disabled={!isSaved || isPublished}
        >
          Publish
        </Button>
      ) : (
        <Button
          onClick={() => updatePublishedStatus('draft')}
          disabled={!isSaved || isDraft}
          buttonStyle="secondary"
        >
          Unpublish
        </Button>
      )}
    </div>
  )
}

export default PublishButton
