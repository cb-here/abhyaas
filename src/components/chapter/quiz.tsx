import { Disclosure } from '@/components/chapter/disclosure'
import { RichText } from '@/components/chapter/rich-text'

import type { QuizItem } from '@/content/types'

export const Quiz = ({ items }: { items: QuizItem[] }) => {
  return (
    <section className='space-y-5'>
      <h2 id='test-yourself' className='font-display pt-8 text-3xl leading-tight font-bold'>
        Test yourself
      </h2>
      <p>Answer in your head first, then open it.</p>
      <div className='bg-card divide-y overflow-hidden rounded-md border'>
        {items.map(({ q, a }) => (
          <Disclosure key={q} summary={<RichText text={q} />}>
            <p className='px-4 pt-1 pb-5 leading-relaxed sm:px-5'>
              <RichText text={a} />
            </p>
          </Disclosure>
        ))}
      </div>
    </section>
  )
}
