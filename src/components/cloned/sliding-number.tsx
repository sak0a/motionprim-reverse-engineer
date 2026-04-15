import { useRef, useLayoutEffect, useEffect } from 'react'
import { createSpring } from '@/lib/spring'

const SPRING_CONFIG = {
  stiffness: 280,
  damping: 18,
  mass: 0.3,
}

/**
 * Strategy: the spring lives in a ref and is NEVER destroyed by effects.
 * Instead, it's created lazily in useLayoutEffect and persists for the
 * component's real lifetime. On actual unmount, we destroy it in
 * useEffect cleanup — but we use a generation counter to avoid
 * StrictMode's fake unmount from killing a live spring.
 *
 * Key insight: useRef values persist through StrictMode's unmount/remount
 * cycle. So we track a "mount generation" — the cleanup increments it,
 * and a setTimeout checks if the generation changed (real unmount) or
 * stayed the same (StrictMode re-mounted).
 */
function Digit({ value, place }: { value: number; place: number }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const numberRefs = useRef<(HTMLSpanElement | null)[]>(Array(10).fill(null))
  const springRef = useRef<ReturnType<typeof createSpring> | null>(null)
  const heightRef = useRef(0)
  const mountGenRef = useRef(0)
  const targetDigit = Math.floor(value / place) % 10

  // Measure height + ensure spring exists + update target
  useLayoutEffect(() => {
    // Measure
    const container = containerRef.current
    if (!container) return
    const invisible = container.querySelector<HTMLElement>('[data-invisible]')
    if (invisible) {
      heightRef.current = invisible.getBoundingClientRect().height
    }
    const h = heightRef.current
    if (!h) return

    function applyPositions(latest: number) {
      for (let n = 0; n < 10; n++) {
        const el = numberRefs.current[n]
        if (!el) continue
        const placeValue = latest % 10
        const offset = (10 + n - placeValue) % 10
        let y = offset * h
        if (offset > 5) {
          y -= 10 * h
        }
        el.style.transform = `translateY(${y}px)`
      }
    }

    // Create spring lazily
    if (!springRef.current) {
      const spring = createSpring(SPRING_CONFIG)
      spring.initialize(targetDigit)
      springRef.current = spring
      applyPositions(targetDigit)
    }

    // Re-subscribe with fresh closure and animate to target
    springRef.current.subscribe(applyPositions)
    springRef.current.set(targetDigit)
  })

  // Cleanup: use deferred destruction to survive StrictMode
  useEffect(() => {
    const mountGen = mountGenRef
    mountGen.current++

    return () => {
      const genAtCleanup = mountGen.current
      // Defer destruction — if StrictMode re-mounts, mountGenRef will
      // be incremented again before this timeout fires
      setTimeout(() => {
        if (mountGen.current === genAtCleanup) {
          // Not re-mounted — this is a real unmount
          springRef.current?.destroy()
          springRef.current = null
        }
      }, 50)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative inline-block w-[1ch] overflow-x-visible overflow-y-clip leading-none tabular-nums"
    >
      <div data-invisible className="invisible">0</div>
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={i}
          ref={(el) => { numberRefs.current[i] = el }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {i}
        </span>
      ))}
    </div>
  )
}

type SlidingNumberProps = {
  value: number
  padStart?: boolean
  decimalSeparator?: string
}

export function SlidingNumber({
  value,
  padStart = false,
  decimalSeparator = '.',
}: SlidingNumberProps) {
  const absValue = Math.abs(value)
  const [integerPart, decimalPart] = absValue.toString().split('.')
  const integerValue = parseInt(integerPart, 10)
  const paddedInteger =
    padStart && integerValue < 10 ? `0${integerPart}` : integerPart
  const integerDigits = paddedInteger.split('')
  const integerPlaces = integerDigits.map((_, i) =>
    Math.pow(10, integerDigits.length - i - 1)
  )

  return (
    <div className="flex items-center">
      {value < 0 && '-'}
      {integerDigits.map((_, index) => (
        <Digit
          key={`pos-${integerPlaces[index]}`}
          value={integerValue}
          place={integerPlaces[index]}
        />
      ))}
      {decimalPart && (
        <>
          <span>{decimalSeparator}</span>
          {decimalPart.split('').map((_, index) => (
            <Digit
              key={`decimal-${index}`}
              value={parseInt(decimalPart, 10)}
              place={Math.pow(10, decimalPart.length - index - 1)}
            />
          ))}
        </>
      )}
    </div>
  )
}
