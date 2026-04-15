export type SpringOptions = {
  stiffness?: number
  damping?: number
  mass?: number
}

export function createSpring(options: SpringOptions = {}) {
  const {
    stiffness = 280,
    damping = 18,
    mass = 0.3,
  } = options

  let current = 0
  let target = 0
  let velocity = 0
  let rafId: number | null = null
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  let onUpdateCb: ((value: number) => void) | null = null
  let onCompleteCb: (() => void) | null = null
  let lastTime: number | null = null

  function schedule() {
    // Use rAF when the page is visible, fall back to setTimeout when hidden
    // (rAF callbacks are paused for hidden/background tabs)
    if (typeof document !== 'undefined' && document.hidden) {
      timeoutId = setTimeout(() => {
        timeoutId = null
        tick(performance.now())
      }, 16)
    } else {
      rafId = requestAnimationFrame(tick)
    }
  }

  function cancelScheduled() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    if (timeoutId !== null) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  function tick(time: number) {
    rafId = null
    timeoutId = null

    if (lastTime === null) {
      lastTime = time
      schedule()
      return
    }

    // Cap dt to avoid large jumps (e.g. when tab is inactive)
    const dt = Math.min((time - lastTime) / 1000, 0.064)
    lastTime = time

    const displacement = current - target
    const springForce = -stiffness * displacement
    const dampingForce = -damping * velocity
    const acceleration = (springForce + dampingForce) / mass

    velocity += acceleration * dt
    current += velocity * dt

    if (Math.abs(velocity) < 0.01 && Math.abs(current - target) < 0.001) {
      current = target
      velocity = 0
      onUpdateCb?.(current)
      onCompleteCb?.()
      lastTime = null
      return
    }

    onUpdateCb?.(current)
    schedule()
  }

  return {
    set(newTarget: number) {
      target = newTarget
      lastTime = null
      cancelScheduled()
      schedule()
    },
    initialize(value: number) {
      current = value
      target = value
      velocity = 0
    },
    subscribe(callback: (value: number) => void) {
      onUpdateCb = callback
    },
    onComplete(callback: () => void) {
      onCompleteCb = callback
    },
    destroy() {
      cancelScheduled()
      lastTime = null
    },
    get() {
      return current
    },
  }
}

/**
 * Pre-compute spring keyframes for use with Web Animations API.
 * Returns an array of values from `from` to `to` following spring physics.
 */
export function springKeyframes(
  from: number,
  to: number,
  options: SpringOptions = {},
  steps = 60
): number[] {
  const {
    stiffness = 280,
    damping = 18,
    mass = 0.3,
  } = options

  const values: number[] = [from]
  let current = from
  let velocity = 0
  const dt = 1 / 60

  for (let i = 0; i < steps; i++) {
    const displacement = current - to
    const springForce = -stiffness * displacement
    const dampingForce = -damping * velocity
    const acceleration = (springForce + dampingForce) / mass

    velocity += acceleration * dt
    current += velocity * dt
    values.push(current)

    if (Math.abs(velocity) < 0.01 && Math.abs(current - to) < 0.001) {
      values.push(to)
      break
    }
  }

  if (values[values.length - 1] !== to) {
    values.push(to)
  }

  return values
}
