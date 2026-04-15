<script setup lang="ts">
import {
  ref,
  computed,
  watch,
  onMounted,
  onUnmounted,
  defineComponent,
  h,
  type PropType,
} from 'vue'

// ---------------------------------------------------------------------------
// Spring physics engine (self-contained, no external dependencies)
// ---------------------------------------------------------------------------

type SpringOptions = {
  stiffness?: number
  damping?: number
  mass?: number
}

function createSpring(options: SpringOptions = {}) {
  const { stiffness = 280, damping = 18, mass = 0.3 } = options

  let current = 0
  let target = 0
  let velocity = 0
  let animating = false
  let rafId: number | null = null
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  let onUpdateCb: ((value: number) => void) | null = null
  let onCompleteCb: (() => void) | null = null
  let lastTime: number | null = null

  function schedule() {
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
      animating = false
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
      animating = true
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
      animating = false
      lastTime = null
    },
    get() {
      return current
    },
  }
}

// ---------------------------------------------------------------------------
// Digit sub-component (renderless, uses h() for render)
// ---------------------------------------------------------------------------

const SPRING_CONFIG: SpringOptions = {
  stiffness: 280,
  damping: 18,
  mass: 0.3,
}

const Digit = defineComponent({
  name: 'Digit',
  props: {
    value: { type: Number, required: true },
    place: { type: Number, required: true },
  },
  setup(props) {
    const containerRef = ref<HTMLDivElement | null>(null)
    const numberRefs = ref<(HTMLSpanElement | null)[]>(Array(10).fill(null))
    let spring: ReturnType<typeof createSpring> | null = null
    let height = 0

    function applyPositions(latest: number) {
      const h = height
      if (!h) return
      for (let n = 0; n < 10; n++) {
        const el = numberRefs.value[n]
        if (!el) continue
        const placeValue = latest % 10
        const offset = (10 + n - placeValue) % 10
        let y = offset * h
        if (offset > 5) y -= 10 * h
        el.style.transform = `translateY(${y}px)`
      }
    }

    function initSpring() {
      const container = containerRef.value
      if (!container) return

      const invisible = container.querySelector<HTMLElement>('[data-invisible]')
      if (invisible) {
        height = invisible.getBoundingClientRect().height
      }
      if (!height) return

      const targetDigit = Math.floor(props.value / props.place) % 10

      if (!spring) {
        spring = createSpring(SPRING_CONFIG)
        spring.initialize(targetDigit)
        spring.subscribe(applyPositions)
        applyPositions(targetDigit)
      }

      spring.subscribe(applyPositions)
      spring.set(targetDigit)
    }

    onMounted(() => {
      initSpring()
    })

    watch(
      () => Math.floor(props.value / props.place) % 10,
      () => {
        if (!spring) {
          initSpring()
          return
        }
        const targetDigit = Math.floor(props.value / props.place) % 10
        spring.set(targetDigit)
      },
    )

    onUnmounted(() => {
      spring?.destroy()
      spring = null
    })

    return () =>
      h(
        'div',
        {
          ref: containerRef,
          class:
            'relative inline-block w-[1ch] overflow-x-visible overflow-y-clip leading-none tabular-nums',
        },
        [
          h(
            'div',
            { 'data-invisible': '', class: 'invisible' },
            '0',
          ),
          ...Array.from({ length: 10 }, (_, i) =>
            h(
              'span',
              {
                ref: (el: any) => {
                  numberRefs.value[i] = el
                },
                class: 'absolute inset-0 flex items-center justify-center',
              },
              String(i),
            ),
          ),
        ],
      )
  },
})

// ---------------------------------------------------------------------------
// Main SlidingNumber component
// ---------------------------------------------------------------------------

const props = withDefaults(
  defineProps<{
    value: number
    padStart?: boolean
    decimalSeparator?: string
  }>(),
  {
    padStart: false,
    decimalSeparator: '.',
  },
)

const absValue = computed(() => Math.abs(props.value))
const parts = computed(() => absValue.value.toString().split('.'))
const integerPart = computed(() => parts.value[0])
const decimalPart = computed(() => parts.value[1] ?? null)

const integerValue = computed(() => parseInt(integerPart.value, 10))
const paddedInteger = computed(() =>
  props.padStart && integerValue.value < 10
    ? `0${integerPart.value}`
    : integerPart.value,
)
const integerDigits = computed(() => paddedInteger.value.split(''))
const integerPlaces = computed(() =>
  integerDigits.value.map((_, i) =>
    Math.pow(10, integerDigits.value.length - i - 1),
  ),
)

const decimalValue = computed(() =>
  decimalPart.value !== null ? parseInt(decimalPart.value, 10) : 0,
)
const decimalDigits = computed(() =>
  decimalPart.value !== null ? decimalPart.value.split('') : [],
)
const decimalPlaces = computed(() =>
  decimalDigits.value.map((_, i) =>
    Math.pow(10, decimalDigits.value.length - i - 1),
  ),
)
</script>

<template>
  <div class="flex items-center">
    <template v-if="value < 0">-</template>
    <Digit
      v-for="(_, index) in integerDigits"
      :key="`pos-${integerPlaces[index]}`"
      :value="integerValue"
      :place="integerPlaces[index]"
    />
    <template v-if="decimalPart !== null">
      <span>{{ decimalSeparator }}</span>
      <Digit
        v-for="(_, index) in decimalDigits"
        :key="`decimal-${index}`"
        :value="decimalValue"
        :place="decimalPlaces[index]"
      />
    </template>
  </div>
</template>
