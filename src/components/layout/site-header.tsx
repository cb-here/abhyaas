import Link from 'next/link'

import { GithubIcon } from '@/components/layout/github-icon'
import { Mark } from '@/components/layout/mark'
import { ModeToggle } from '@/components/layout/mode-toggle'

const ICON_LINK =
  'hover:bg-code-border focus-visible:ring-code-muted inline-flex size-11 items-center justify-center rounded-md outline-none focus-visible:ring-3'

export const SiteHeader = () => {
  return (
    <header className='bg-code text-code-foreground sticky top-0 z-20'>
      <div className='mx-auto flex h-18 max-w-3xl items-center justify-between px-6'>
        <Link
          href='/'
          className='focus-visible:ring-code-muted flex items-end gap-3 rounded-md outline-none focus-visible:ring-3'
        >
          <Mark className='h-13' decorative />
          <span className='font-display text-3xl leading-none font-extrabold tracking-tight'>abhyaas</span>
        </Link>
        <div className='-mr-3 flex items-center'>
          <a
            href='https://github.com/cb-here'
            target='_blank'
            rel='noopener noreferrer'
            aria-label='cb-here on GitHub (opens in a new tab)'
            className={ICON_LINK}
          >
            <GithubIcon className='size-5' />
          </a>
          <ModeToggle className={ICON_LINK} />
        </div>
      </div>
    </header>
  )
}
