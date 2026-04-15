import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export type BorderTrailProps = {
  className?: string
  size?: number
  duration?: number
  onAnimationComplete?: () => void
  style?: React.CSSProperties
}

export function BorderTrail({
  className,
  size = 60,
  duration = 5,
  onAnimationComplete,
  style,
}: BorderTrailProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const anim = el.animate(
      [{ offsetDistance: '0%' }, { offsetDistance: '100%' }],
      {
        duration: duration * 1000,
        easing: 'linear',
        iterations: Infinity,
      },
    )

    if (onAnimationComplete) {
      anim.addEventListener('finish', onAnimationComplete)
    }

    return () => anim.cancel()
  }, [duration, onAnimationComplete])

  return (
    <div className="pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]">
      <div
        ref={ref}
        className={cn('absolute aspect-square bg-zinc-500', className)}
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${size}px)`,
          ...style,
        }}
      />
    </div>
  )
}
