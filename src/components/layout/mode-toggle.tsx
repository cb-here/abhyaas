'use client'

import { MoonStarIcon, SunIcon } from 'lucide-react'
import { useTheme } from 'next-themes'

export const ModeToggle = ({ className }: { className?: string }) => {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <button type='button' className={className} onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
      <MoonStarIcon aria-hidden className='size-5 dark:hidden' />
      <SunIcon aria-hidden className='hidden size-5 dark:block' />
      <span className='sr-only'>Switch between light and dark</span>
    </button>
  )
}
