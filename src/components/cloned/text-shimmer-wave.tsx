import { type JSX } from 'react'
import { cn } from '@/lib/utils'

export type TextShimmerWaveProps = {
  children: string
  as?: keyof JSX.IntrinsicElements
  className?: string
  duration?: number
  zDistance?: number
  xDistance?: number
  yDistance?: number
  spread?: number
  scaleDistance?: number
  rotateYDistance?: number
}

const KEYFRAMES_NAME = 'shimmer-wave-clone'

let styleInjected = false
function injectStyle() {
  if (styleInjected || typeof document === 'undefined') return
  const style = document.createElement('style')
  style.textContent = `
@keyframes ${KEYFRAMES_NAME} {
  0%, 100% {
    transform: translateZ(0px) translateX(0px) translateY(0px) scale(1) rotateY(0deg);
    color: var(--base-color);
  }
  50% {
    transform: translateZ(var(--sw-z)) translateX(var(--sw-x)) translateY(var(--sw-y)) scale(var(--sw-scale)) rotateY(var(--sw-rotateY));
    color: var(--base-gradient-color);
  }
}
`
  document.head.appendChild(style)
  styleInjected = true
}

export function TextShimmerWave({
  children,
  as: Component = 'p',
  className,
  duration = 1,
  zDistance = 10,
  xDistance = 2,
  yDistance = -2,
  spread = 1,
  scaleDistance = 1.1,
  rotateYDistance = 10,
}: TextShimmerWaveProps) {
  injectStyle()

  const repeatDelay = (children.length * 0.05) / spread
  const totalDuration = duration + repeatDelay

  return (
    <Component
      className={cn(
        'relative inline-block [perspective:500px]',
        '[--base-color:#a1a1aa] [--base-gradient-color:#000]',
        'dark:[--base-color:#71717a] dark:[--base-gradient-color:#ffffff]',
        className
      )}
      style={{ color: 'var(--base-color)' } as React.CSSProperties}
    >
      {children.split('').map((char, i) => {
        const delay = (i * duration * (1 / spread)) / children.length

        return (
          <span
            key={i}
            className={cn(
              'inline-block whitespace-pre [transform-style:preserve-3d]'
            )}
            style={
              {
                '--sw-z': `${zDistance}px`,
                '--sw-x': `${xDistance}px`,
                '--sw-y': `${yDistance}px`,
                '--sw-scale': `${scaleDistance}`,
                '--sw-rotateY': `${rotateYDistance}deg`,
                animation: `${KEYFRAMES_NAME} ${totalDuration}s ease-in-out ${delay}s infinite`,
              } as React.CSSProperties
            }
          >
            {char}
          </span>
        )
      })}
    </Component>
  )
}
