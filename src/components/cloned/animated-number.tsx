import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { createSpring, type SpringOptions } from '@/lib/spring'

export type AnimatedNumberProps = {
  value: number
  className?: string
  springOptions?: SpringOptions
  as?: React.ElementType
}

export function AnimatedNumber({
  value,
  className,
  springOptions,
  as: Component = 'span',
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(Math.round(value).toLocaleString())
  const springRef = useRef<ReturnType<typeof createSpring> | null>(null)
  const initializedRef = useRef(false)

  useEffect(() => {
    const spring = createSpring(springOptions)
    spring.initialize(value)
    spring.subscribe((v) => {
      setDisplay(Math.round(v).toLocaleString())
    })
    springRef.current = spring
    initializedRef.current = true

    return () => spring.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!initializedRef.current || !springRef.current) return
    springRef.current.set(value)
  }, [value])

  return (
    <Component className={cn('tabular-nums', className)}>
      {display}
    </Component>
  )
}
