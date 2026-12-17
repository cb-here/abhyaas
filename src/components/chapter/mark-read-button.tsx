'use client'

import { useState } from 'react'

import { Check } from 'lucide-react'

import { useReadChapter } from '@/hooks/use-read-chapter'

import { cn } from '@/lib/utils'

type MarkReadButtonProps = {
  topicSlug: string
  chapterId: string
}

export const MarkReadButton = ({ topicSlug, chapterId }: MarkReadButtonProps) => {
  const { isRead, setRead } = useReadChapter(topicSlug, chapterId)
  const [failed, setFailed] = useState(false)

  return (
    <div className='mt-16'>
      <button
        type='button'
        aria-pressed={isRead}
        onClick={() => setFailed(!setRead(!isRead))}
        className='focus-visible:ring-ring/50 hover:bg-card inline-flex min-h-12 items-center gap-3 rounded-md border px-4 text-lg font-semibold outline-none focus-visible:ring-3'
      >
        <span
          aria-hidden
          className={cn(
            'border-foreground flex size-6 items-center justify-center rounded-sm border-2',
            isRead && 'bg-foreground text-background'
          )}
        >
          {isRead && <Check strokeWidth={3} className='size-4' />}
        </span>
        I’ve read this chapter
      </button>
      {failed && (
        <p role='alert' className='mt-3'>
          Your browser is blocking storage, so this couldn’t be saved.
        </p>
      )}
    </div>
  )
}
