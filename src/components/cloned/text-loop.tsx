import { cn } from '@/lib/utils'
import { useState, useEffect, Children, useRef, useCallback } from 'react'

export type TextLoopProps = {
  children: React.ReactNode[]
  className?: string
  interval?: number
  transition?: { duration?: number }
  onIndexChange?: (index: number) => void
  trigger?: boolean
}

export function TextLoop({
  children,
  className,
  interval = 2,
  transition = { duration: 0.3 },
  onIndexChange,
  trigger = true,
}: TextLoopProps) {
  const items = Children.toArray(children)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [exitingIndex, setExitingIndex] = useState<number | null>(null)
  const [phase, setPhase] = useState<'idle' | 'transitioning'>('idle')
  const exitRef = useRef<HTMLDivElement>(null)
  const enterRef = useRef<HTMLDivElement>(null)

  const dur = (transition?.duration ?? 0.3) * 1000

  const doTransition = useCallback(() => {
    setPhase('transitioning')
    setExitingIndex(currentIndex)
    const next = (currentIndex + 1) % items.length
    setCurrentIndex(next)
    onIndexChange?.(next)

    setTimeout(() => {
      setExitingIndex(null)
      setPhase('idle')
    }, dur)
  }, [currentIndex, items.length, onIndexChange, dur])

  useEffect(() => {
    if (!trigger) return

    const intervalMs = interval * 1000
    const timer = setInterval(doTransition, intervalMs)
    return () => clearInterval(timer)
  }, [interval, trigger, doTransition])

  const transitionStyle = `transform ${dur}ms ease, opacity ${dur}ms ease`

  return (
    <div className={cn('relative inline-block whitespace-nowrap', className)}>
      {/* Exiting element */}
      {exitingIndex !== null && (
        <div
          ref={exitRef}
          style={{
            position: 'absolute',
            inset: 0,
            transition: transitionStyle,
            transform: 'translateY(-20px)',
            opacity: 0,
          }}
        >
          {items[exitingIndex]}
        </div>
      )}

      {/* Current element */}
      <div
        ref={enterRef}
        style={{
          transition: phase === 'transitioning' ? transitionStyle : 'none',
          transform: phase === 'transitioning' ? 'translateY(0)' : 'translateY(0)',
          opacity: 1,
        }}
        key={currentIndex}
      >
        {items[currentIndex]}
      </div>

      {/* Invisible spacer to maintain width */}
      {phase === 'transitioning' && exitingIndex !== null && (
        <div style={{ visibility: 'hidden', position: 'absolute' }}>
          {items[exitingIndex]}
        </div>
      )}
    </div>
  )
}
