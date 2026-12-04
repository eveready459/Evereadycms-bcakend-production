'use client'

import { Button } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { UIFieldClientComponent, UIFieldClientProps } from 'payload'

const ResetButton: UIFieldClientComponent = (props: UIFieldClientProps) => {
  const router = useRouter()
  const handReset = () => {
    router.back()
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Button onClick={() => handReset()}>Go Back</Button>
    </div>
  )
}

export default ResetButton
