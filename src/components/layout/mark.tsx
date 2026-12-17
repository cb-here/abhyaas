import mark from '@/assets/mark.webp'

import { cn } from '@/lib/utils'

type MarkProps = {
  className?: string
  decorative?: boolean
}

export const Mark = ({ className, decorative = false }: MarkProps) => {
  return (
    <span
      {...(decorative
        ? { 'aria-hidden': true }
        : { role: 'img', 'aria-label': 'Abhyaas logo: a kneeling figure holding up a giant pencil' })}
      style={{ maskImage: `url(${mark.src})` }}
      className={cn(
        'inline-block aspect-[667/729] shrink-0 bg-current mask-contain mask-bottom mask-no-repeat',
        className
      )}
    />
  )
}
