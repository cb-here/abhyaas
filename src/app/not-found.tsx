import Link from 'next/link'

import { Mark } from '@/components/layout/mark'
import { Button } from '@/components/ui/button'

const NotFound = () => {
  return (
    <main className='flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center'>
      <Mark className='h-48' />
      <h1 className='font-display text-3xl font-bold'>This page doesn’t exist</h1>
      <Button size='lg' asChild>
        <Link href='/'>Go to the home page</Link>
      </Button>
    </main>
  )
}

export default NotFound
