import Link from 'next/link'

import type { ChapterContent } from '@/content/types'

import { cn } from '@/lib/utils'

type ChapterPagerProps = {
  topicSlug: string
  previous?: ChapterContent
  next?: ChapterContent
}

const LINK =
  'hover:bg-card focus-visible:ring-ring/50 flex flex-col rounded-md border p-5 outline-none focus-visible:ring-3'

export const ChapterPager = ({ topicSlug, previous, next }: ChapterPagerProps) => {
  return (
    <nav aria-label='Chapters' className='mt-6 grid gap-4 sm:grid-cols-2'>
      {previous && (
        <Link href={`/${topicSlug}/${previous.id}`} className={LINK}>
          <span className='text-muted-foreground'>Previous</span>
          <span className='font-display text-xl font-bold'>{previous.title}</span>
        </Link>
      )}
      {next && (
        <Link href={`/${topicSlug}/${next.id}`} className={cn(LINK, 'sm:col-start-2 sm:text-right')}>
          <span className='text-muted-foreground'>Next</span>
          <span className='font-display text-xl font-bold'>{next.title}</span>
        </Link>
      )}
    </nav>
  )
}
