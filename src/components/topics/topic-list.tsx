import Link from 'next/link'

import { PencilProgress } from '@/components/topics/pencil-progress'

import type { Topic } from '@/content/topics'

import { cn } from '@/lib/utils'

type TopicListProps = {
  topics: Topic[]
  className?: string
}

export const TopicList = ({ topics, className }: TopicListProps) => {
  return (
    <ul className={cn('flex flex-col gap-5', className)}>
      {topics.map(({ slug, title, description, stack, milestones }) => (
        <li
          key={slug}
          className='bg-card hover:border-foreground has-focus-visible:ring-ring/50 relative rounded-md rounded-tr-[4rem] border p-6 has-focus-visible:ring-3 sm:p-8'
        >
          <h2 className='font-display pr-10 text-2xl leading-tight font-bold sm:text-3xl'>
            <Link href={`/${slug}`} className='outline-none after:absolute after:inset-0'>
              {title}
            </Link>
          </h2>
          <p className='mt-3 text-lg leading-relaxed'>{description}</p>
          <p className='text-muted-foreground mt-2'>{stack.join(', ')}</p>
          <div className='mt-6 flex flex-wrap items-center gap-x-4 gap-y-2'>
            <PencilProgress {...milestones} className='w-44' />
            <p aria-hidden>
              {milestones.done} of {milestones.total} milestones done
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
