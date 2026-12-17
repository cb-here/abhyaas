import { useId } from 'react'

type PencilProgressProps = {
  done: number
  total: number
  className?: string
}

const WIDTH = 400
const PENCIL = 'M20 2 H346 L398 25 L346 48 H20 A18 18 0 0 1 2 30 V20 A18 18 0 0 1 20 2 Z'

export const PencilProgress = ({ done, total, className }: PencilProgressProps) => {
  const clip = useId()
  const filled = (WIDTH * done) / total

  return (
    <svg
      viewBox={`0 0 ${WIDTH} 50`}
      role='img'
      aria-label={`${done} of ${total} milestones done`}
      className={className}
      fill='none'
    >
      <clipPath id={clip}>
        <path d={PENCIL} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect width={filled} height='50' className='fill-foreground' />
        <path
          d={`M34 17 H${Math.max(34, Math.min(filled, 326))} M34 33 H${Math.max(34, Math.min(filled, 326))}`}
          className='stroke-background'
          strokeWidth='1.5'
        />
      </g>
      <path d={PENCIL} className='stroke-foreground' strokeWidth='3' strokeLinejoin='round' />
      <path d='M346 2 V48 M374 14.5 V35.5' className='stroke-foreground' strokeWidth='2' />
    </svg>
  )
}
