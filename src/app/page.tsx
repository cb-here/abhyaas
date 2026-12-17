import { TopicList } from '@/components/topics/topic-list'

import { topics } from '@/content/topics'

const Home = () => {
  return (
    <main className='mx-auto w-full max-w-3xl flex-1 px-6 pt-10 pb-20 sm:pt-16 sm:pb-28'>
      <h1 className='font-display text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl'>
        Everything I’m learning, one project at a time.
      </h1>
      <TopicList topics={topics} className='mt-10 sm:mt-14' />
    </main>
  )
}

export default Home
