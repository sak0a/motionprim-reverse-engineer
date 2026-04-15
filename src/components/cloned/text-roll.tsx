import { useEffect, useRef } from 'react'

export type TextRollProps = {
  children: string
  duration?: number
  getEnterDelay?: (index: number) => number
  getExitDelay?: (index: number) => number
  className?: string
  onAnimationComplete?: () => void
}

export function TextRoll({
  children,
  duration = 0.5,
  getEnterDelay = (i) => i * 0.1,
  getExitDelay = (i) => i * 0.1 + 0.2,
  className,
  onAnimationComplete,
}: TextRollProps) {
  const containerRef = useRef<HTMLSpanElement>(null)

  const letters = children.split('')

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const enterSpans = container.querySelectorAll<HTMLSpanElement>('[data-enter]')
    const exitSpans = container.querySelectorAll<HTMLSpanElement>('[data-exit]')

    const animations: Animation[] = []

    enterSpans.forEach((span, i) => {
      const anim = span.animate(
        [
          { transform: 'rotateX(0deg)' },
          { transform: 'rotateX(90deg)' },
        ],
        {
          duration: duration * 1000,
          delay: getEnterDelay(i) * 1000,
          easing: 'ease-in',
          fill: 'forwards',
        }
      )
      animations.push(anim)
    })

    exitSpans.forEach((span, i) => {
      const anim = span.animate(
        [
          { transform: 'rotateX(90deg)' },
          { transform: 'rotateX(0deg)' },
        ],
        {
          duration: duration * 1000,
          delay: getExitDelay(i) * 1000,
          easing: 'ease-in',
          fill: 'forwards',
        }
      )
      animations.push(anim)
    })

    // Fire onAnimationComplete when the last exit animation finishes
    if (onAnimationComplete && exitSpans.length > 0) {
      const lastAnim = animations[animations.length - 1]
      lastAnim.finished.then(() => {
        onAnimationComplete()
      })
    }

    return () => {
      animations.forEach((a) => a.cancel())
    }
  }, [children, duration, getEnterDelay, getExitDelay, onAnimationComplete])

  return (
    <span className={className} ref={containerRef}>
      {letters.map((letter, i) => (
        <span
          key={i}
          className="relative inline-block [perspective:10000px] [transform-style:preserve-3d] [width:auto]"
          aria-hidden="true"
        >
          <span
            data-enter
            className="absolute inline-block [backface-visibility:hidden] [transform-origin:50%_25%]"
          >
            {letter === ' ' ? '\u00A0' : letter}
          </span>
          <span
            data-exit
            className="absolute inline-block [backface-visibility:hidden] [transform-origin:50%_100%]"
            style={{ transform: 'rotateX(90deg)' }}
          >
            {letter === ' ' ? '\u00A0' : letter}
          </span>
          <span className="invisible">
            {letter === ' ' ? '\u00A0' : letter}
          </span>
        </span>
      ))}
      <span className="sr-only">{children}</span>
    </span>
  )
}
