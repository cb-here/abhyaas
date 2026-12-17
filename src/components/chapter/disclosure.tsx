import type { ReactNode } from 'react'

import { ChevronDown } from 'lucide-react'

type DisclosureProps = {
  summary: ReactNode
  children: ReactNode
  open?: boolean
}

export const Disclosure = ({ summary, children, open }: DisclosureProps) => {
  return (
    <details open={open} className='group'>
      <summary className='hover:bg-muted/60 focus-visible:ring-ring/50 flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 outline-none focus-visible:ring-3 focus-visible:ring-inset sm:px-5 [&::-webkit-details-marker]:hidden'>
        <span className='min-w-0 wrap-anywhere'>{summary}</span>
        <ChevronDown aria-hidden className='size-5 shrink-0 group-open:rotate-180' />
      </summary>
      {children}
    </details>
  )
}
