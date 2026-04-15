import { cn } from '@/lib/utils'
import { useRef, useEffect, useMemo, useState, useLayoutEffect, useId } from 'react'
import { springKeyframes, type SpringOptions } from '@/lib/spring'

export type TextMorphProps = {
  children: string
  as?: React.ElementType
  className?: string
  style?: React.CSSProperties
}

const SPRING_CONFIG: SpringOptions = {
  stiffness: 280,
  damping: 18,
  mass: 0.3,
}

function getCharId(char: string, counts: Record<string, number>): string {
  const lowerChar = char.toLowerCase()
  counts[lowerChar] = (counts[lowerChar] || 0) + 1
  return `${lowerChar}${counts[lowerChar]}`
}

export function TextMorph({
  children,
  as: Component = 'p',
  className,
  style,
}: TextMorphProps) {
  const uniqueId = useId()
  const containerRef = useRef<HTMLElement>(null)
  const prevTextRef = useRef(children)
  const charRefsMap = useRef<Map<string, HTMLSpanElement>>(new Map())
  const prevPositionsRef = useRef<Map<string, DOMRect>>(new Map())
  const [text, setText] = useState(children)

  const characters = useMemo(() => {
    const charCounts: Record<string, number> = {}
    return text.split('').map((char) => {
      const id = getCharId(char, charCounts)
      return {
        id: `${uniqueId}-${id}`,
        label: char === ' ' ? '\u00A0' : char,
      }
    })
  }, [text, uniqueId])

  // When children prop changes, capture old positions then update text
  useEffect(() => {
    if (children === prevTextRef.current) return

    // Capture current positions before re-render
    const positions = new Map<string, DOMRect>()
    charRefsMap.current.forEach((el, id) => {
      if (el) {
        positions.set(id, el.getBoundingClientRect())
      }
    })
    prevPositionsRef.current = positions

    prevTextRef.current = children
    setText(children)
  }, [children])

  // After text updates, run FLIP animations
  useLayoutEffect(() => {
    const prevPositions = prevPositionsRef.current
    if (prevPositions.size === 0) return

    const animations: Animation[] = []

    charRefsMap.current.forEach((el, id) => {
      if (!el) return
      const prevRect = prevPositions.get(id)
      const newRect = el.getBoundingClientRect()

      if (prevRect) {
        // Persisting character — FLIP animation
        const dx = prevRect.left - newRect.left
        const dy = prevRect.top - newRect.top

        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          // Generate spring keyframes for smooth FLIP
          const xFrames = springKeyframes(dx, 0, SPRING_CONFIG, 60)
          const yFrames = springKeyframes(dy, 0, SPRING_CONFIG, 60)
          const keyframes = xFrames.map((x, i) => ({
            transform: `translate(${x}px, ${yFrames[i] ?? 0}px)`,
          }))

          const anim = el.animate(keyframes, {
            duration: xFrames.length * (1000 / 60),
            easing: 'linear',
            fill: 'none',
          })
          animations.push(anim)
        }
      } else {
        // New character — fade in
        const anim = el.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          {
            duration: 300,
            easing: 'ease-out',
            fill: 'none',
          }
        )
        animations.push(anim)
      }
    })

    // Check for removed characters (were in prevPositions but not in current charRefsMap)
    // These are already gone from the DOM, so we can't animate them out directly.
    // Instead we handle this by animating new characters in — the visual effect is similar.

    prevPositionsRef.current = new Map()

    return () => {
      animations.forEach((a) => a.cancel())
    }
  }, [text])

  return (
    <Component className={cn(className)} aria-label={children} style={style} ref={containerRef}>
      {characters.map((character) => (
        <span
          key={character.id}
          ref={(el) => {
            if (el) {
              charRefsMap.current.set(character.id, el)
            } else {
              charRefsMap.current.delete(character.id)
            }
          }}
          className="inline-block"
          aria-hidden="true"
        >
          {character.label}
        </span>
      ))}
    </Component>
  )
}
