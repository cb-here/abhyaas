import { GithubIcon } from '@/components/layout/github-icon'

export const SiteFooter = () => {
  return (
    <footer className='bg-code text-code-foreground'>
      <div className='mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-3 text-sm'>
        <p>© {new Date().getFullYear()} abhyaas</p>
        <a
          href='https://github.com/cb-here'
          target='_blank'
          rel='noopener noreferrer'
          aria-label='cb-here on GitHub (opens in a new tab)'
          className='focus-visible:ring-code-muted -mr-2 inline-flex min-h-11 items-center gap-2 rounded-md px-2 underline-offset-4 outline-none hover:underline focus-visible:ring-3'
        >
          <GithubIcon className='size-4' />
          cb-here
        </a>
      </div>
    </footer>
  )
}
