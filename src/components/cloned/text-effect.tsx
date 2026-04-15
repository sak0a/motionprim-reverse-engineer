import React, { useEffect, useRef, useState, useCallback } from 'react'
import { cn } from '@/lib/utils'

export type PresetType = 'blur' | 'fade-in-blur' | 'scale' | 'fade' | 'slide'
export type PerType = 'word' | 'char' | 'line'

export type TextEffectProps = {
  children: string
  per?: PerType
  as?: keyof React.JSX.IntrinsicElements
  className?: string
  preset?: PresetType
  delay?: number
  speedReveal?: number
  speedSegment?: number
  trigger?: boolean
  onAnimationComplete?: () => void
  onAnimationStart?: () => void
  segmentWrapperClassName?: string
  style?: React.CSSProperties
}

const defaultStaggerTimes: Record<PerType, number> = {
  char: 0.03,
  word: 0.05,
  line: 0.1,
}

type PresetKeyframes = {
  hidden: Record<string, string | number>
  visible: Record<string, string | number>
}

const presetKeyframeMap: Record<PresetType, PresetKeyframes> = {
  blur: {
    hidden: { opacity: 0, filter: 'blur(12px)' },
    visible: { opacity: 1, filter: 'blur(0px)' },
  },
  'fade-in-blur': {
    hidden: { opacity: 0, transform: 'translateY(20px)', filter: 'blur(12px)' },
    visible: { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' },
  },
  scale: {
    hidden: { opacity: 0, transform: 'scale(0)' },
    visible: { opacity: 1, transform: 'scale(1)' },
  },
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  },
  slide: {
    hidden: { opacity: 0, transform: 'translateY(20px)' },
    visible: { opacity: 1, transform: 'translateY(0px)' },
  },
}

const splitText = (text: string, per: PerType): string[] => {
  if (per === 'line') return text.split('\n')
  return text.split(/(\s+)/)
}

export function TextEffect({
  children,
  per = 'word',
  as: Component = 'p',
  className,
  preset = 'fade',
  delay = 0,
  speedReveal = 1,
  speedSegment = 1,
  trigger = true,
  onAnimationComplete,
  onAnimationStart,
  segmentWrapperClassName,
  style,
}: TextEffectProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(trigger)
  const animationsRef = useRef<Animation[]>([])
  const hasStartedRef = useRef(false)

  const segments = splitText(children, per)
  const stagger = defaultStaggerTimes[per] / speedReveal
  const baseDuration = 0.3 / speedSegment
  const presetKf = presetKeyframeMap[preset]

  const animate = useCallback(() => {
    const container = containerRef.current
    if (!container) return

    // Cancel any existing animations
    animationsRef.current.forEach((a) => a.cancel())
    animationsRef.current = []

    const segments = container.querySelectorAll<HTMLElement>('[data-segment]')
    if (segments.length === 0) return

    hasStartedRef.current = false

    segments.forEach((el, i) => {
      // Set initial hidden state
      Object.assign(el.style, presetKf.hidden)

      const segmentDelay = delay + i * stagger
      const anim = el.animate(
        [
          presetKf.hidden as Keyframe,
          presetKf.visible as Keyframe,
        ],
        {
          duration: baseDuration * 1000,
          delay: segmentDelay * 1000,
          fill: 'forwards',
          easing: 'ease-out',
        }
      )

      if (i === 0) {
        anim.ready.then(() => {
          if (!hasStartedRef.current) {
            hasStartedRef.current = true
            onAnimationStart?.()
          }
        })
      }

      animationsRef.current.push(anim)
    })

    // Fire onAnimationComplete when the last segment finishes
    const lastAnim = animationsRef.current[animationsRef.current.length - 1]
    if (lastAnim && onAnimationComplete) {
      lastAnim.finished.then(() => {
        onAnimationComplete()
      })
    }
  }, [delay, stagger, baseDuration, presetKf, onAnimationComplete, onAnimationStart])

  const animateExit = useCallback(() => {
    const container = containerRef.current
    if (!container) return

    animationsRef.current.forEach((a) => a.cancel())
    animationsRef.current = []

    const segments = container.querySelectorAll<HTMLElement>('[data-segment]')
    const total = segments.length

    segments.forEach((el, i) => {
      const reverseIndex = total - 1 - i
      const segmentDelay = reverseIndex * stagger

      const anim = el.animate(
        [
          presetKf.visible as Keyframe,
          presetKf.hidden as Keyframe,
        ],
        {
          duration: baseDuration * 1000,
          delay: segmentDelay * 1000,
          fill: 'forwards',
          easing: 'ease-in',
        }
      )

      animationsRef.current.push(anim)
    })
  }, [stagger, baseDuration, presetKf])

  useEffect(() => {
    if (trigger) {
      setVisible(true)
      // Need to wait one frame for the DOM to render
      requestAnimationFrame(() => {
        animate()
      })
    } else {
      animateExit()
      // After exit animation, hide
      const totalExitTime = (segments.length * stagger + baseDuration) * 1000
      const timeout = setTimeout(() => {
        setVisible(false)
      }, totalExitTime)
      return () => clearTimeout(timeout)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      animationsRef.current.forEach((a) => a.cancel())
    }
  }, [])

  if (!visible && !trigger) return null

  const renderSegment = (segment: string, index: number) => {
    if (per === 'line') {
      return (
        <span key={`line-${index}`} data-segment className="block" style={presetKf.hidden as React.CSSProperties}>
          {segment}
        </span>
      )
    }

    if (per === 'word') {
      const content = (
        <span
          key={`word-${index}`}
          data-segment
          aria-hidden="true"
          className="inline-block whitespace-pre"
          style={presetKf.hidden as React.CSSProperties}
        >
          {segment}
        </span>
      )

      if (!segmentWrapperClassName) return content

      return (
        <span key={`word-wrapper-${index}`} className={cn('inline-block', segmentWrapperClassName)}>
          {content}
        </span>
      )
    }

    // per === 'char'
    const content = (
      <span key={`char-group-${index}`} className="inline-block whitespace-pre">
        {segment.split('').map((char, charIndex) => (
          <span
            key={`char-${index}-${charIndex}`}
            data-segment
            aria-hidden="true"
            className="inline-block whitespace-pre"
            style={presetKf.hidden as React.CSSProperties}
          >
            {char}
          </span>
        ))}
      </span>
    )

    if (!segmentWrapperClassName) return content

    return (
      <span key={`char-wrapper-${index}`} className={cn('inline-block', segmentWrapperClassName)}>
        {content}
      </span>
    )
  }

  const Tag = Component as React.ElementType

  return (
    <Tag ref={containerRef} className={className} style={style}>
      {per !== 'line' ? <span className="sr-only">{children}</span> : null}
      {segments.map((segment, index) => renderSegment(segment, index))}
    </Tag>
  )
}
