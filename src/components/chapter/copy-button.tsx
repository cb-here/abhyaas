'use client'

import { useEffect, useState } from 'react'

import { Check, Copy } from 'lucide-react'

type Status = 'idle' | 'copied' | 'failed'

const LABELS: Record<Status, string> = { idle: 'Copy', copied: 'Copied', failed: 'Couldn’t copy' }

export const CopyButton = ({ text }: { text: string }) => {
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => {
    if (status === 'idle') return

    const timer = setTimeout(() => setStatus('idle'), 2000)

    return () => clearTimeout(timer)
  }, [status])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  const Icon = status === 'copied' ? Check : Copy

  return (
    <button
      type='button'
      onClick={copy}
      className='hover:bg-code-border focus-visible:ring-code-muted inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3 text-sm outline-none focus-visible:ring-3'
    >
      <Icon aria-hidden className='size-4' />
      <span aria-live='polite'>{LABELS[status]}</span>
    </button>
  )
}
