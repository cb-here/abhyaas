import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

import { BlockView } from '@/components/chapter/block-view'
import { ChapterPager } from '@/components/chapter/chapter-pager'
import { Disclosure } from '@/components/chapter/disclosure'
import { MarkReadButton } from '@/components/chapter/mark-read-button'
import { Quiz } from '@/components/chapter/quiz'
import { RichText } from '@/components/chapter/rich-text'

import { getTopic, topics } from '@/content/topics'

import { slugify } from '@/lib/slugify'

type ChapterPageProps = { params: Promise<{ topic: string; chapter: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  topics.flatMap(({ slug, chapters }) => chapters.map(({ id }) => ({ topic: slug, chapter: id })))

const findChapter = async (params: ChapterPageProps['params']) => {
  const { topic: slug, chapter: id } = await params
  const topic = getTopic(slug)
  const index = topic?.chapters.findIndex(chapter => chapter.id === id) ?? -1

  if (!topic || index === -1) notFound()

  return { topic, index, chapter: topic.chapters[index] }
}

export const generateMetadata = async ({ params }: ChapterPageProps): Promise<Metadata> => {
  const { topic, chapter } = await findChapter(params)

  return { title: `${chapter.title} · ${topic.title}`, description: `${chapter.title}: notes from ${topic.title}.` }
}

const ChapterPage = async ({ params }: ChapterPageProps) => {
  const { topic, index, chapter } = await findChapter(params)
  const questions = topic.quiz.filter(item => item.chapter === chapter.id)

  const headings = chapter.blocks.flatMap(block =>
    block.type === 'h2' ? [{ id: slugify(block.text), text: block.text }] : []
  )

  if (questions.length) headings.push({ id: 'test-yourself', text: 'Test yourself' })

  return (
    <main className='mx-auto w-full max-w-3xl flex-1 px-6 pt-6 pb-20 sm:pt-10 sm:pb-28'>
      <Link
        href={`/${topic.slug}`}
        className='focus-visible:ring-ring/50 -ml-2 inline-flex min-h-11 items-center gap-2 rounded-md px-2 underline-offset-4 outline-none hover:underline focus-visible:ring-3'
      >
        <ArrowLeft aria-hidden className='size-4' />
        {topic.title}
      </Link>
      <h1 className='font-display mt-4 text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl'>
        {chapter.title}
      </h1>
      <p className='mt-5 text-xl leading-relaxed'>
        <RichText text={chapter.summary} />
      </p>
      {headings.length > 2 && (
        <nav aria-label='On this page' className='bg-card mt-8 overflow-hidden rounded-md border'>
          <Disclosure summary='On this page'>
            <ul className='px-4 pb-4 sm:px-5'>
              {headings.map(({ id, text }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className='focus-visible:ring-ring/50 block rounded-md py-2 underline-offset-4 outline-none hover:underline focus-visible:ring-3'
                  >
                    <RichText text={text} />
                  </a>
                </li>
              ))}
            </ul>
          </Disclosure>
        </nav>
      )}
      <article className='mt-8 space-y-6 text-lg'>
        {chapter.blocks.map((block, position) => (
          <BlockView key={position} block={block} files={topic.files} />
        ))}
        {questions.length > 0 && <Quiz items={questions} />}
      </article>
      <MarkReadButton topicSlug={topic.slug} chapterId={chapter.id} />
      <ChapterPager topicSlug={topic.slug} previous={topic.chapters[index - 1]} next={topic.chapters[index + 1]} />
    </main>
  )
}

export default ChapterPage
