import Link from 'next/link'

import { ReadTick } from '@/components/topics/read-tick'

import { milestoneNumber } from '@/content/topics'

import type { Topic } from '@/content/topics'

export const ChapterList = ({ topic }: { topic: Topic }) => {
  return (
    <ol className='border-t'>
      {topic.chapters.map(({ id, title }) => {
        const milestone = milestoneNumber(id)

        return (
          <li key={id} className='border-b'>
            <Link
              href={`/${topic.slug}/${id}`}
              className='hover:bg-card focus-visible:ring-ring/50 -mx-3 flex items-baseline gap-4 rounded-md px-3 py-4 outline-none focus-visible:ring-3'
            >
              <span className='text-muted-foreground w-8 shrink-0'>{milestone && `M${milestone}`}</span>
              <span className='font-display min-w-0 flex-1 text-xl font-bold sm:text-2xl'>{title}</span>
              {milestone !== null && milestone > topic.milestones.done && (
                <span className='text-muted-foreground shrink-0'>In progress</span>
              )}
              <ReadTick topicSlug={topic.slug} chapterId={id} />
            </Link>
          </li>
        )
      })}
    </ol>
  )
}
