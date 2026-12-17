import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ChapterList } from '@/components/topics/chapter-list'
import { PencilProgress } from '@/components/topics/pencil-progress'

import { getTopic, topics } from '@/content/topics'

type TopicPageProps = { params: Promise<{ topic: string }> }

export const dynamicParams = false

export const generateStaticParams = () => topics.map(({ slug }) => ({ topic: slug }))

export const generateMetadata = async ({ params }: TopicPageProps): Promise<Metadata> => {
  const topic = getTopic((await params).topic)

  return { title: topic?.title, description: topic?.description }
}

const TopicPage = async ({ params }: TopicPageProps) => {
  const topic = getTopic((await params).topic)

  if (!topic) notFound()

  const { title, description, stack, milestones } = topic

  return (
    <main className='mx-auto w-full max-w-3xl flex-1 px-6 pt-10 pb-20 sm:pt-16 sm:pb-28'>
      <h1 className='font-display text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl'>{title}</h1>
      <p className='mt-5 text-lg leading-relaxed'>{description}</p>
      <p className='text-muted-foreground mt-2'>{stack.join(', ')}</p>
      <div className='mt-6 mb-12 flex flex-wrap items-center gap-x-4 gap-y-2'>
        <PencilProgress {...milestones} className='w-44' />
        <p aria-hidden>
          {milestones.done} of {milestones.total} milestones done
        </p>
      </div>
      <h2 className='sr-only'>Chapters</h2>
      <ChapterList topic={topic} />
    </main>
  )
}

export default TopicPage
