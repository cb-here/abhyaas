'use client'

import { Check } from 'lucide-react'

import { useReadChapter } from '@/hooks/use-read-chapter'

type ReadTickProps = {
  topicSlug: string
  chapterId: string
}

export const ReadTick = ({ topicSlug, chapterId }: ReadTickProps) => {
  const { isRead } = useReadChapter(topicSlug, chapterId)

  return (
    <span className='w-5 shrink-0 self-center'>
      {isRead && (
        <>
          <Check aria-hidden strokeWidth={3} className='size-5' />
          <span className='sr-only'>Read</span>
        </>
      )}
    </span>
  )
}
