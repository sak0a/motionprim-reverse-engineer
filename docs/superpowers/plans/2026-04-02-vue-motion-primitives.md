# Vue Motion Primitives Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port all 11 cloned motion-primitive components from React to Vue 3, maintaining identical visual behavior, props, and animation quality.

**Architecture:** Each React component is translated to a Vue 3 SFC using `<script setup lang="ts">`. React hooks map to Vue equivalents: `useState` -> `ref()`, `useEffect` -> `watch()`/`onMounted()`/`onUnmounted()`, `useMemo` -> `computed()`, `useRef` -> template refs or plain variables, `createPortal` -> `<Teleport>`. All animations use the same Web Animations API / CSS keyframe approach as the React clones (no framer-motion, no Vue animation libraries). The `spring.ts` utility is pure TypeScript and copies as-is.

**Tech Stack:** Vue 3 (Composition API, `<script setup>`), TypeScript, Vite, Tailwind CSS v4, Web Animations API

**Target project:** `/Users/laurinfrank/Library/CloudStorage/Dropbox/Code/Web/cs2-weaponpaints-vue`

**Source project (React clones):** `/Users/laurinfrank/Library/CloudStorage/Dropbox/Code/Web/motionprim-reverse-engineer/src/components/cloned/`

---

## React -> Vue Translation Reference

| React | Vue |
|---|---|
| `useState(x)` | `ref(x)` |
| `useRef<T>(null)` (DOM) | `ref<T \| null>(null)` + `ref="name"` in template |
| `useRef(x)` (value) | `let x = val` (plain variable, not reactive) |
| `useEffect(() => {}, [])` | `onMounted(() => {})` |
| `useEffect(() => cleanup, [])` | `onMounted(...)` + `onUnmounted(cleanup)` |
| `useEffect(() => {}, [dep])` | `watch(() => dep, () => {})` |
| `useLayoutEffect(() => {}, [dep])` | `watch(() => dep, () => {}, { flush: 'post' })` + `nextTick()` |
| `useMemo(() => val, [deps])` | `computed(() => val)` |
| `useCallback(fn, deps)` | plain function (not needed in Vue) |
| `useId()` | counter-based `let id = 0; function useId() { return \`mp-${id++}\` }` |
| `React.memo(Comp)` | not needed (Vue tracks reactivity) |
| `children: string` | `text` prop |
| `children: ReactNode[]` | `<slot>` + `useSlots()` |
| `as="p"` dynamic tag | `<component :is="tag">` |
| `className={cn(...)}` | `:class="[...]"` array syntax |
| `createPortal(el, document.body)` | `<Teleport to="body">` |
| `Children.toArray(children)` | `slots.default?.() ?? []` |
| `ref={el => map.set(id, el)}` callback ref | `@vue:mounted` + template ref function |

---

## File Structure

All new files go in the Vue project at `/Users/laurinfrank/Library/CloudStorage/Dropbox/Code/Web/cs2-weaponpaints-vue/`.

```
src/
├── lib/
│   └── spring.ts                          # Copy from React project (pure TS)
├── composables/
│   └── useClickOutside.ts                 # Vue composable port
├── components/
│   └── motion/
│       ├── TextScramble.vue               # State-based scramble
│       ├── BorderTrail.vue                # WAAPI offset-path animation
│       ├── TextShimmer.vue                # CSS keyframe shimmer
│       ├── TextShimmerWave.vue            # CSS keyframe wave
│       ├── TextRoll.vue                   # WAAPI 3D rotation
│       ├── TextEffect.vue                 # WAAPI staggered presets
│       ├── TextLoop.vue                   # CSS transition loop (slots)
│       ├── TextMorph.vue                  # FLIP + spring keyframes
│       ├── AnimatedNumber.vue             # Spring-based number
│       ├── SlidingNumber.vue              # Spring-based digit slots
│       ├── MorphingDialog.vue             # FLIP dialog (provide/inject)
│       ├── MorphingDialogTrigger.vue      # Dialog trigger
│       ├── MorphingDialogContainer.vue    # Portal + backdrop + animations
│       ├── MorphingDialogContent.vue      # Content wrapper
│       ├── MorphingDialogImage.vue        # Image element
│       ├── MorphingDialogTitle.vue        # Title element
│       ├── MorphingDialogSubtitle.vue     # Subtitle element
│       ├── MorphingDialogDescription.vue  # Description element
│       └── MorphingDialogClose.vue        # Close button
└── views/
    └── MotionDemoView.vue                 # Demo page for all components
```

---

### Task 1: Copy spring utility

**Files:**
- Create: `src/lib/spring.ts`

- [ ] **Step 1: Copy spring.ts from React project**

Copy the file `/Users/laurinfrank/Library/CloudStorage/Dropbox/Code/Web/motionprim-reverse-engineer/src/lib/spring.ts` to `/Users/laurinfrank/Library/CloudStorage/Dropbox/Code/Web/cs2-weaponpaints-vue/src/lib/spring.ts`.

This file is pure TypeScript with zero React dependencies. No changes needed.

- [ ] **Step 2: Create the lib directory if needed**

```bash
mkdir -p /Users/laurinfrank/Library/CloudStorage/Dropbox/Code/Web/cs2-weaponpaints-vue/src/lib
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/laurinfrank/Library/CloudStorage/Dropbox/Code/Web/cs2-weaponpaints-vue && npm run build
```

---

### Task 2: Create useClickOutside composable

**Files:**
- Create: `src/composables/useClickOutside.ts`

- [ ] **Step 1: Write the composable**

```ts
import { onMounted, onUnmounted, type Ref } from 'vue'

export function useClickOutside(
  target: Ref<HTMLElement | null>,
  callback: () => void
) {
  function handler(event: MouseEvent | TouchEvent) {
    const el = target.value
    if (!el || el.contains(event.target as Node)) return
    callback()
  }

  onMounted(() => {
    document.addEventListener('mousedown', handler)
    document.addEventListener('touchstart', handler)
  })

  onUnmounted(() => {
    document.removeEventListener('mousedown', handler)
    document.removeEventListener('touchstart', handler)
  })
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/laurinfrank/Library/CloudStorage/Dropbox/Code/Web/cs2-weaponpaints-vue && npm run build
```

---

### Task 3: TextScramble.vue

**Files:**
- Create: `src/components/motion/TextScramble.vue`

- [ ] **Step 1: Create the component**

```vue
<template>
  <component :is="tag" :class="className">{{ displayText }}</component>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

const props = withDefaults(defineProps<{
  text: string
  duration?: number
  speed?: number
  characterSet?: string
  tag?: string
  className?: string
  trigger?: boolean
}>(), {
  duration: 0.8,
  speed: 0.04,
  characterSet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
  tag: 'p',
  trigger: true,
})

const emit = defineEmits<{
  scrambleComplete: []
}>()

const scrambledText = ref<string | null>(null)
const displayText = computed(() => scrambledText.value ?? props.text)
let isAnimating = false

function scramble() {
  if (isAnimating) return
  isAnimating = true
  const steps = props.duration / props.speed
  let step = 0

  const interval = setInterval(() => {
    let scrambled = ''
    const progress = step / steps

    for (let i = 0; i < props.text.length; i++) {
      if (props.text[i] === ' ') {
        scrambled += ' '
        continue
      }
      if (progress * props.text.length > i) {
        scrambled += props.text[i]
      } else {
        scrambled += props.characterSet[Math.floor(Math.random() * props.characterSet.length)]
      }
    }

    scrambledText.value = scrambled
    step++

    if (step > steps) {
      clearInterval(interval)
      scrambledText.value = null
      isAnimating = false
      emit('scrambleComplete')
    }
  }, props.speed * 1000)
}

watch(() => props.trigger, (val) => {
  if (val) scramble()
}, { immediate: true })
</script>
```

- [ ] **Step 2: Verify build**

---

### Task 4: BorderTrail.vue

**Files:**
- Create: `src/components/motion/BorderTrail.vue`

- [ ] **Step 1: Create the component**

```vue
<template>
  <div class="pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]">
    <div
      ref="trailRef"
      :class="['absolute aspect-square bg-zinc-500', className]"
      :style="{
        width: `${size}px`,
        offsetPath: `rect(0 auto auto 0 round ${size}px)`,
        ...style,
      }"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const props = withDefaults(defineProps<{
  className?: string
  size?: number
  duration?: number
  style?: Record<string, string>
}>(), {
  size: 60,
  duration: 5,
})

const emit = defineEmits<{
  animationComplete: []
}>()

const trailRef = ref<HTMLDivElement | null>(null)
let anim: Animation | null = null

onMounted(() => {
  const el = trailRef.value
  if (!el) return

  anim = el.animate(
    [{ offsetDistance: '0%' }, { offsetDistance: '100%' }],
    { duration: props.duration * 1000, easing: 'linear', iterations: Infinity },
  )

  anim.addEventListener('finish', () => emit('animationComplete'))
})

onUnmounted(() => {
  anim?.cancel()
})
</script>
```

- [ ] **Step 2: Verify build**

---

### Task 5: TextShimmer.vue

**Files:**
- Create: `src/components/motion/TextShimmer.vue`

- [ ] **Step 1: Create the component**

```vue
<template>
  <component
    :is="tag"
    :class="[
      'relative inline-block bg-[length:250%_100%,auto] bg-clip-text',
      'text-transparent [--base-color:#a1a1aa] [--base-gradient-color:#000]',
      '[background-repeat:no-repeat,padding-box] [--bg:linear-gradient(90deg,#0000_calc(50%-var(--spread)),var(--base-gradient-color),#0000_calc(50%+var(--spread)))]',
      'dark:[--base-color:#71717a] dark:[--base-gradient-color:#ffffff] dark:[--bg:linear-gradient(90deg,#0000_calc(50%-var(--spread)),var(--base-gradient-color),#0000_calc(50%+var(--spread)))]',
      className,
    ]"
    :style="{
      '--spread': `${dynamicSpread}px`,
      backgroundImage: `var(--bg), linear-gradient(var(--base-color), var(--base-color))`,
      animation: `text-shimmer ${duration}s linear infinite`,
    }"
  >
    {{ text }}
  </component>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'

const props = withDefaults(defineProps<{
  text: string
  tag?: string
  className?: string
  duration?: number
  spread?: number
}>(), {
  tag: 'p',
  duration: 2,
  spread: 2,
})

const dynamicSpread = computed(() => props.text.length * props.spread)

let styleInjected = false
onMounted(() => {
  if (styleInjected) return
  const style = document.createElement('style')
  style.textContent = `
@keyframes text-shimmer {
  from { background-position: 100% center; }
  to { background-position: 0% center; }
}`
  document.head.appendChild(style)
  styleInjected = true
})
</script>
```

- [ ] **Step 2: Verify build**

---

### Task 6: TextShimmerWave.vue

**Files:**
- Create: `src/components/motion/TextShimmerWave.vue`

- [ ] **Step 1: Create the component**

```vue
<template>
  <component
    :is="tag"
    :class="[
      'relative inline-block [perspective:500px]',
      '[--base-color:#a1a1aa] [--base-gradient-color:#000]',
      'dark:[--base-color:#71717a] dark:[--base-gradient-color:#ffffff]',
      className,
    ]"
    :style="{ color: 'var(--base-color)' }"
  >
    <span
      v-for="(char, i) in chars"
      :key="i"
      class="inline-block whitespace-pre [transform-style:preserve-3d]"
      :style="{
        '--sw-z': `${zDistance}px`,
        '--sw-x': `${xDistance}px`,
        '--sw-y': `${yDistance}px`,
        '--sw-scale': `${scaleDistance}`,
        '--sw-rotateY': `${rotateYDistance}deg`,
        animation: `shimmer-wave-clone ${totalDuration}s ease-in-out ${(i * duration * (1 / spread)) / text.length}s infinite`,
      }"
    >{{ char }}</span>
  </component>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'

const props = withDefaults(defineProps<{
  text: string
  tag?: string
  className?: string
  duration?: number
  zDistance?: number
  xDistance?: number
  yDistance?: number
  spread?: number
  scaleDistance?: number
  rotateYDistance?: number
}>(), {
  tag: 'p',
  duration: 1,
  zDistance: 10,
  xDistance: 2,
  yDistance: -2,
  spread: 1,
  scaleDistance: 1.1,
  rotateYDistance: 10,
})

const chars = computed(() => props.text.split(''))
const totalDuration = computed(() => props.duration + (props.text.length * 0.05) / props.spread)

let styleInjected = false
onMounted(() => {
  if (styleInjected) return
  const style = document.createElement('style')
  style.textContent = `
@keyframes shimmer-wave-clone {
  0%, 100% {
    transform: translateZ(0px) translateX(0px) translateY(0px) scale(1) rotateY(0deg);
    color: var(--base-color);
  }
  50% {
    transform: translateZ(var(--sw-z)) translateX(var(--sw-x)) translateY(var(--sw-y)) scale(var(--sw-scale)) rotateY(var(--sw-rotateY));
    color: var(--base-gradient-color);
  }
}`
  document.head.appendChild(style)
  styleInjected = true
})
</script>
```

- [ ] **Step 2: Verify build**

---

### Task 7: TextRoll.vue

**Files:**
- Create: `src/components/motion/TextRoll.vue`

- [ ] **Step 1: Create the component**

```vue
<template>
  <span ref="containerRef" :class="className">
    <span
      v-for="(letter, i) in letters"
      :key="i"
      class="relative inline-block [perspective:10000px] [transform-style:preserve-3d] [width:auto]"
      aria-hidden="true"
    >
      <span data-enter class="absolute inline-block [backface-visibility:hidden] [transform-origin:50%_25%]">
        {{ letter === ' ' ? '\u00A0' : letter }}
      </span>
      <span data-exit class="absolute inline-block [backface-visibility:hidden] [transform-origin:50%_100%]" style="transform: rotateX(90deg)">
        {{ letter === ' ' ? '\u00A0' : letter }}
      </span>
      <span class="invisible">
        {{ letter === ' ' ? '\u00A0' : letter }}
      </span>
    </span>
    <span class="sr-only">{{ text }}</span>
  </span>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted, nextTick } from 'vue'

const props = withDefaults(defineProps<{
  text: string
  duration?: number
  getEnterDelay?: (index: number) => number
  getExitDelay?: (index: number) => number
  className?: string
}>(), {
  duration: 0.5,
  getEnterDelay: (i: number) => i * 0.1,
  getExitDelay: (i: number) => i * 0.1 + 0.2,
})

const emit = defineEmits<{
  animationComplete: []
}>()

const containerRef = ref<HTMLSpanElement | null>(null)
const letters = computed(() => props.text.split(''))
let animations: Animation[] = []

function animate() {
  const container = containerRef.value
  if (!container) return

  animations.forEach((a) => a.cancel())
  animations = []

  const enterSpans = container.querySelectorAll<HTMLSpanElement>('[data-enter]')
  const exitSpans = container.querySelectorAll<HTMLSpanElement>('[data-exit]')

  enterSpans.forEach((span, i) => {
    const anim = span.animate(
      [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(90deg)' }],
      { duration: props.duration * 1000, delay: props.getEnterDelay(i) * 1000, easing: 'ease-in', fill: 'forwards' },
    )
    animations.push(anim)
  })

  exitSpans.forEach((span, i) => {
    const anim = span.animate(
      [{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }],
      { duration: props.duration * 1000, delay: props.getExitDelay(i) * 1000, easing: 'ease-in', fill: 'forwards' },
    )
    animations.push(anim)
  })

  if (exitSpans.length > 0) {
    animations[animations.length - 1].finished.then(() => emit('animationComplete'))
  }
}

watch(() => props.text, () => {
  nextTick(animate)
}, { immediate: true })

onUnmounted(() => {
  animations.forEach((a) => a.cancel())
})
</script>
```

- [ ] **Step 2: Verify build**

---

### Task 8: TextEffect.vue

**Files:**
- Create: `src/components/motion/TextEffect.vue`

- [ ] **Step 1: Create the component**

This is the most complex text component. It supports per-word/char/line animations with 5 presets.

```vue
<template>
  <component
    v-if="visible || trigger"
    :is="tag"
    ref="containerRef"
    :class="className"
    :style="style"
  >
    <span v-if="per !== 'line'" class="sr-only">{{ text }}</span>
    <template v-for="(segment, index) in segments" :key="`${per}-${index}-${segment}`">
      <!-- line mode -->
      <span
        v-if="per === 'line'"
        data-segment
        class="block"
        :style="presetKf.hidden"
      >{{ segment }}</span>

      <!-- word mode -->
      <template v-else-if="per === 'word'">
        <span v-if="segmentWrapperClassName" :class="['inline-block', segmentWrapperClassName]">
          <span data-segment aria-hidden="true" class="inline-block whitespace-pre" :style="presetKf.hidden">{{ segment }}</span>
        </span>
        <span v-else data-segment aria-hidden="true" class="inline-block whitespace-pre" :style="presetKf.hidden">{{ segment }}</span>
      </template>

      <!-- char mode -->
      <template v-else>
        <span v-if="segmentWrapperClassName" :class="['inline-block', segmentWrapperClassName]">
          <span class="inline-block whitespace-pre">
            <span
              v-for="(char, ci) in segment.split('')"
              :key="ci"
              data-segment
              aria-hidden="true"
              class="inline-block whitespace-pre"
              :style="presetKf.hidden"
            >{{ char }}</span>
          </span>
        </span>
        <span v-else class="inline-block whitespace-pre">
          <span
            v-for="(char, ci) in segment.split('')"
            :key="ci"
            data-segment
            aria-hidden="true"
            class="inline-block whitespace-pre"
            :style="presetKf.hidden"
          >{{ char }}</span>
        </span>
      </template>
    </template>
  </component>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted, nextTick } from 'vue'

type PresetType = 'blur' | 'fade-in-blur' | 'scale' | 'fade' | 'slide'
type PerType = 'word' | 'char' | 'line'
type KfPair = { hidden: Record<string, string | number>; visible: Record<string, string | number> }

const props = withDefaults(defineProps<{
  text: string
  per?: PerType
  tag?: string
  className?: string
  preset?: PresetType
  delay?: number
  speedReveal?: number
  speedSegment?: number
  trigger?: boolean
  segmentWrapperClassName?: string
  style?: Record<string, string>
}>(), {
  per: 'word',
  tag: 'p',
  preset: 'fade',
  delay: 0,
  speedReveal: 1,
  speedSegment: 1,
  trigger: true,
})

const emit = defineEmits<{
  animationComplete: []
  animationStart: []
}>()

const defaultStaggerTimes: Record<PerType, number> = { char: 0.03, word: 0.05, line: 0.1 }

const presetKeyframeMap: Record<PresetType, KfPair> = {
  blur: { hidden: { opacity: 0, filter: 'blur(12px)' }, visible: { opacity: 1, filter: 'blur(0px)' } },
  'fade-in-blur': { hidden: { opacity: 0, transform: 'translateY(20px)', filter: 'blur(12px)' }, visible: { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' } },
  scale: { hidden: { opacity: 0, transform: 'scale(0)' }, visible: { opacity: 1, transform: 'scale(1)' } },
  fade: { hidden: { opacity: 0 }, visible: { opacity: 1 } },
  slide: { hidden: { opacity: 0, transform: 'translateY(20px)' }, visible: { opacity: 1, transform: 'translateY(0px)' } },
}

const containerRef = ref<HTMLElement | null>(null)
const visible = ref(props.trigger)
let animations: Animation[] = []
let hasStarted = false

const segments = computed(() => {
  if (props.per === 'line') return props.text.split('\n')
  return props.text.split(/(\s+)/)
})

const stagger = computed(() => defaultStaggerTimes[props.per] / props.speedReveal)
const baseDuration = computed(() => 0.3 / props.speedSegment)
const presetKf = computed(() => presetKeyframeMap[props.preset])

function animateIn() {
  const container = containerRef.value
  if (!container) return
  animations.forEach((a) => a.cancel())
  animations = []
  hasStarted = false

  const els = container.querySelectorAll<HTMLElement>('[data-segment]')
  if (els.length === 0) return

  els.forEach((el, i) => {
    Object.assign(el.style, presetKf.value.hidden)
    const segDelay = props.delay + i * stagger.value
    const anim = el.animate(
      [presetKf.value.hidden as Keyframe, presetKf.value.visible as Keyframe],
      { duration: baseDuration.value * 1000, delay: segDelay * 1000, fill: 'forwards', easing: 'ease-out' },
    )
    if (i === 0) {
      anim.ready.then(() => {
        if (!hasStarted) { hasStarted = true; emit('animationStart') }
      })
    }
    animations.push(anim)
  })

  const last = animations[animations.length - 1]
  if (last) last.finished.then(() => emit('animationComplete'))
}

function animateExit() {
  const container = containerRef.value
  if (!container) return
  animations.forEach((a) => a.cancel())
  animations = []

  const els = container.querySelectorAll<HTMLElement>('[data-segment]')
  const total = els.length

  els.forEach((el, i) => {
    const reverseIndex = total - 1 - i
    const segDelay = reverseIndex * stagger.value
    const anim = el.animate(
      [presetKf.value.visible as Keyframe, presetKf.value.hidden as Keyframe],
      { duration: baseDuration.value * 1000, delay: segDelay * 1000, fill: 'forwards', easing: 'ease-in' },
    )
    animations.push(anim)
  })
}

watch(() => props.trigger, (val) => {
  if (val) {
    visible.value = true
    nextTick(animateIn)
  } else {
    animateExit()
    const totalExitTime = (segments.value.length * stagger.value + baseDuration.value) * 1000
    setTimeout(() => { visible.value = false }, totalExitTime)
  }
}, { immediate: true })

onUnmounted(() => {
  animations.forEach((a) => a.cancel())
})
</script>
```

- [ ] **Step 2: Verify build**

---

### Task 9: TextLoop.vue

**Files:**
- Create: `src/components/motion/TextLoop.vue`

- [ ] **Step 1: Create the component**

This component uses slots to accept child elements and cycles through them.

```vue
<template>
  <div :class="['relative inline-block whitespace-nowrap', className]">
    <!-- Exiting element -->
    <div
      v-if="exitingIndex !== null"
      :style="{
        position: 'absolute',
        inset: 0,
        transition: transitionStyle,
        transform: 'translateY(-20px)',
        opacity: 0,
      }"
    >
      <component :is="items[exitingIndex]" />
    </div>

    <!-- Current element -->
    <div
      :key="currentIndex"
      :style="{
        transition: phase === 'transitioning' ? transitionStyle : 'none',
        transform: 'translateY(0)',
        opacity: 1,
      }"
    >
      <component :is="items[currentIndex]" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted, useSlots } from 'vue'

const props = withDefaults(defineProps<{
  className?: string
  interval?: number
  transition?: { duration?: number }
  trigger?: boolean
}>(), {
  interval: 2,
  transition: () => ({ duration: 0.3 }),
  trigger: true,
})

const emit = defineEmits<{
  indexChange: [index: number]
}>()

const slots = useSlots()
const items = computed(() => slots.default?.() ?? [])
const currentIndex = ref(0)
const exitingIndex = ref<number | null>(null)
const phase = ref<'idle' | 'transitioning'>('idle')

const dur = computed(() => (props.transition?.duration ?? 0.3) * 1000)
const transitionStyle = computed(() => `transform ${dur.value}ms ease, opacity ${dur.value}ms ease`)

let intervalTimer: ReturnType<typeof setInterval> | null = null

function doTransition() {
  phase.value = 'transitioning'
  exitingIndex.value = currentIndex.value
  const next = (currentIndex.value + 1) % items.value.length
  currentIndex.value = next
  emit('indexChange', next)

  setTimeout(() => {
    exitingIndex.value = null
    phase.value = 'idle'
  }, dur.value)
}

watch([() => props.interval, () => props.trigger], ([, trig]) => {
  if (intervalTimer) clearInterval(intervalTimer)
  if (!trig) return
  intervalTimer = setInterval(doTransition, props.interval * 1000)
}, { immediate: true })

onUnmounted(() => {
  if (intervalTimer) clearInterval(intervalTimer)
})
</script>
```

- [ ] **Step 2: Verify build**

---

### Task 10: TextMorph.vue

**Files:**
- Create: `src/components/motion/TextMorph.vue`

- [ ] **Step 1: Create the component**

Uses FLIP animation with spring keyframes for smooth character morphing.

```vue
<template>
  <component :is="tag" :class="className" :style="style" :aria-label="text" ref="containerRef">
    <span
      v-for="char in characters"
      :key="char.id"
      :ref="(el) => setCharRef(char.id, el as HTMLSpanElement | null)"
      class="inline-block"
      aria-hidden="true"
    >{{ char.label }}</span>
  </component>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { springKeyframes, type SpringOptions } from '@/lib/spring'

const props = withDefaults(defineProps<{
  text: string
  tag?: string
  className?: string
  style?: Record<string, string>
}>(), {
  tag: 'p',
})

const SPRING_CONFIG: SpringOptions = { stiffness: 280, damping: 18, mass: 0.3 }

let idCounter = 0
const uid = `mp-${idCounter++}`

const containerRef = ref<HTMLElement | null>(null)
const charRefsMap = new Map<string, HTMLSpanElement>()
let prevPositions = new Map<string, DOMRect>()
let currentText = props.text
let animations: Animation[] = []

function getCharId(char: string, counts: Record<string, number>): string {
  const lower = char.toLowerCase()
  counts[lower] = (counts[lower] || 0) + 1
  return `${uid}-${lower}${counts[lower]}`
}

function setCharRef(id: string, el: HTMLSpanElement | null) {
  if (el) charRefsMap.set(id, el)
  else charRefsMap.delete(id)
}

const characters = computed(() => {
  const counts: Record<string, number> = {}
  return props.text.split('').map((char) => {
    const id = getCharId(char, counts)
    return { id, label: char === ' ' ? '\u00A0' : char }
  })
})

watch(() => props.text, (newText) => {
  if (newText === currentText) return

  // Capture old positions
  prevPositions = new Map()
  charRefsMap.forEach((el, id) => {
    if (el) prevPositions.set(id, el.getBoundingClientRect())
  })
  currentText = newText

  nextTick(() => {
    if (prevPositions.size === 0) return
    animations.forEach((a) => a.cancel())
    animations = []

    charRefsMap.forEach((el, id) => {
      if (!el) return
      const prevRect = prevPositions.get(id)
      const newRect = el.getBoundingClientRect()

      if (prevRect) {
        const dx = prevRect.left - newRect.left
        const dy = prevRect.top - newRect.top
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          const xF = springKeyframes(dx, 0, SPRING_CONFIG, 60)
          const yF = springKeyframes(dy, 0, SPRING_CONFIG, 60)
          const kf = xF.map((x, i) => ({ transform: `translate(${x}px, ${yF[i] ?? 0}px)` }))
          animations.push(el.animate(kf, { duration: xF.length * (1000 / 60), easing: 'linear', fill: 'none' }))
        }
      } else {
        animations.push(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out', fill: 'none' }))
      }
    })
    prevPositions = new Map()
  })
})
</script>
```

- [ ] **Step 2: Verify build**

---

### Task 11: AnimatedNumber.vue

**Files:**
- Create: `src/components/motion/AnimatedNumber.vue`

- [ ] **Step 1: Create the component**

```vue
<template>
  <component :is="tag" :class="['tabular-nums', className]">{{ display }}</component>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { createSpring, type SpringOptions } from '@/lib/spring'

const props = withDefaults(defineProps<{
  value: number
  className?: string
  springOptions?: SpringOptions
  tag?: string
}>(), {
  tag: 'span',
})

const display = ref(Math.round(props.value).toLocaleString())
let spring: ReturnType<typeof createSpring> | null = null

onMounted(() => {
  spring = createSpring(props.springOptions)
  spring.initialize(props.value)
  spring.subscribe((v) => {
    display.value = Math.round(v).toLocaleString()
  })
})

watch(() => props.value, (val) => {
  spring?.set(val)
})

onUnmounted(() => {
  spring?.destroy()
})
</script>
```

- [ ] **Step 2: Verify build**

---

### Task 12: SlidingNumber.vue

**Files:**
- Create: `src/components/motion/SlidingNumber.vue`

- [ ] **Step 1: Create the SlidingDigit internal component and SlidingNumber wrapper**

Since Vue SFCs can't define multiple components in one file the way React can, we'll use a single file with a nested render approach using `<script setup>` and an internal function.

```vue
<template>
  <div class="flex items-center">
    <template v-if="value < 0">-</template>
    <SlidingDigit
      v-for="(place, index) in integerPlaces"
      :key="`pos-${place}`"
      :value="integerValue"
      :place="place"
    />
    <template v-if="decimalPart">
      <span>{{ decimalSeparator }}</span>
      <SlidingDigit
        v-for="(place, index) in decimalPlaces"
        :key="`dec-${index}`"
        :value="decimalValue"
        :place="place"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import SlidingDigit from './SlidingDigit.vue'

const props = withDefaults(defineProps<{
  value: number
  padStart?: boolean
  decimalSeparator?: string
}>(), {
  padStart: false,
  decimalSeparator: '.',
})

const absValue = computed(() => Math.abs(props.value))
const parts = computed(() => absValue.value.toString().split('.'))
const integerPart = computed(() => parts.value[0])
const decimalPart = computed(() => parts.value[1])
const integerValue = computed(() => parseInt(integerPart.value, 10))
const decimalValue = computed(() => decimalPart.value ? parseInt(decimalPart.value, 10) : 0)

const paddedInteger = computed(() =>
  props.padStart && integerValue.value < 10 ? `0${integerPart.value}` : integerPart.value
)
const integerDigits = computed(() => paddedInteger.value.split(''))
const integerPlaces = computed(() =>
  integerDigits.value.map((_, i) => Math.pow(10, integerDigits.value.length - i - 1))
)
const decimalPlaces = computed(() =>
  decimalPart.value
    ? decimalPart.value.split('').map((_, i) => Math.pow(10, decimalPart.value!.length - i - 1))
    : []
)
</script>
```

- [ ] **Step 2: Create SlidingDigit.vue**

Create `src/components/motion/SlidingDigit.vue`:

```vue
<template>
  <div ref="containerRef" class="relative inline-block w-[1ch] overflow-x-visible overflow-y-clip leading-none tabular-nums">
    <div data-invisible class="invisible">0</div>
    <span
      v-for="n in 10"
      :key="n - 1"
      :ref="(el) => setNumberRef(n - 1, el as HTMLSpanElement | null)"
      class="absolute inset-0 flex items-center justify-center"
    >{{ n - 1 }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { createSpring } from '@/lib/spring'

const SPRING_CONFIG = { stiffness: 280, damping: 18, mass: 0.3 }

const props = defineProps<{
  value: number
  place: number
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const numberEls: (HTMLSpanElement | null)[] = Array(10).fill(null)
let spring: ReturnType<typeof createSpring> | null = null
let height = 0

function setNumberRef(index: number, el: HTMLSpanElement | null) {
  numberEls[index] = el
}

function applyPositions(latest: number) {
  if (!height) return
  for (let n = 0; n < 10; n++) {
    const el = numberEls[n]
    if (!el) continue
    const placeValue = latest % 10
    const offset = (10 + n - placeValue) % 10
    let y = offset * height
    if (offset > 5) y -= 10 * height
    el.style.transform = `translateY(${y}px)`
  }
}

onMounted(() => {
  const container = containerRef.value
  if (!container) return
  const invisible = container.querySelector<HTMLElement>('[data-invisible]')
  if (invisible) height = invisible.getBoundingClientRect().height
  if (!height) return

  const targetDigit = Math.floor(props.value / props.place) % 10
  spring = createSpring(SPRING_CONFIG)
  spring.initialize(targetDigit)
  spring.subscribe(applyPositions)
  applyPositions(targetDigit)
})

watch([() => props.value, () => props.place], () => {
  const targetDigit = Math.floor(props.value / props.place) % 10
  spring?.set(targetDigit)
})

onUnmounted(() => {
  spring?.destroy()
})
</script>
```

- [ ] **Step 3: Verify build**

---

### Task 13: MorphingDialog component set

**Files:**
- Create: `src/components/motion/MorphingDialog.vue`
- Create: `src/components/motion/MorphingDialogTrigger.vue`
- Create: `src/components/motion/MorphingDialogContainer.vue`
- Create: `src/components/motion/MorphingDialogContent.vue`
- Create: `src/components/motion/MorphingDialogImage.vue`
- Create: `src/components/motion/MorphingDialogTitle.vue`
- Create: `src/components/motion/MorphingDialogSubtitle.vue`
- Create: `src/components/motion/MorphingDialogDescription.vue`
- Create: `src/components/motion/MorphingDialogClose.vue`

- [ ] **Step 1: Create MorphingDialog.vue (root provider)**

```vue
<template>
  <slot />
</template>

<script setup lang="ts">
import { ref, provide, computed } from 'vue'
import type { InjectionKey, Ref } from 'vue'
import type { SpringOptions } from '@/lib/spring'

export interface MorphingDialogContext {
  isOpen: Ref<boolean>
  setIsOpen: (val: boolean) => void
  triggerRef: Ref<HTMLElement | null>
  springOptions: SpringOptions
}

export const MorphingDialogKey: InjectionKey<MorphingDialogContext> = Symbol('MorphingDialog')

const props = withDefaults(defineProps<{
  transition?: SpringOptions
}>(), {
  transition: () => ({}),
})

const isOpen = ref(false)
const triggerRef = ref<HTMLElement | null>(null)

const springOptions = computed(() => ({
  stiffness: 200, damping: 24, mass: 0.8,
  ...props.transition,
}))

function setIsOpen(val: boolean) {
  isOpen.value = val
}

provide(MorphingDialogKey, {
  isOpen,
  setIsOpen,
  triggerRef,
  springOptions: springOptions.value,
})
</script>
```

- [ ] **Step 2: Create MorphingDialogTrigger.vue**

```vue
<template>
  <div
    ref="el"
    :class="['relative cursor-pointer', className]"
    :style="{ ...style, visibility: isOpen ? 'hidden' : undefined }"
    @click="setIsOpen(true)"
    @keydown.enter.prevent="setIsOpen(true)"
    @keydown.space.prevent="setIsOpen(true)"
    role="button"
    tabindex="0"
    aria-haspopup="dialog"
    :aria-expanded="isOpen"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import { inject, onMounted } from 'vue'
import { MorphingDialogKey, type MorphingDialogContext } from './MorphingDialog.vue'
import { ref as vueRef } from 'vue'

defineProps<{
  className?: string
  style?: Record<string, string>
}>()

const { isOpen, setIsOpen, triggerRef } = inject(MorphingDialogKey) as MorphingDialogContext

const el = vueRef<HTMLElement | null>(null)

onMounted(() => {
  triggerRef.value = el.value
})
</script>
```

- [ ] **Step 3: Create MorphingDialogContainer.vue**

This is the largest sub-component — handles portal, backdrop, open/close animations via FLIP + WAAPI.

```vue
<template>
  <Teleport to="body" v-if="visible">
    <div
      ref="backdropRef"
      class="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
      style="opacity: 0"
      @click="handleClose"
    />
    <div
      ref="contentWrapperRef"
      class="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
    >
      <slot />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, inject, watch, onUnmounted, nextTick } from 'vue'
import { MorphingDialogKey, type MorphingDialogContext } from './MorphingDialog.vue'
import { springKeyframes } from '@/lib/spring'

const { isOpen, setIsOpen, triggerRef, springOptions } = inject(MorphingDialogKey) as MorphingDialogContext

const contentWrapperRef = ref<HTMLDivElement | null>(null)
const backdropRef = ref<HTMLDivElement | null>(null)
const visible = ref(false)
let closing = false

function nextFrame(fn: () => void) {
  if (typeof document !== 'undefined' && document.hidden) {
    setTimeout(fn, 32)
  } else {
    requestAnimationFrame(() => requestAnimationFrame(fn))
  }
}

// Open animation
watch(isOpen, (val) => {
  if (!val) return
  visible.value = true

  nextTick(() => {
    nextFrame(() => {
      const triggerEl = triggerRef.value
      const wrapperEl = contentWrapperRef.value
      if (!triggerEl || !wrapperEl) return

      const contentEl = wrapperEl.querySelector<HTMLElement>('[data-morphing-content]')
      if (!contentEl) return

      const triggerRect = triggerEl.getBoundingClientRect()
      const contentRect = contentEl.getBoundingClientRect()

      const dx = triggerRect.left - contentRect.left
      const dy = triggerRect.top - contentRect.top
      const sx = triggerRect.width / contentRect.width
      const sy = triggerRect.height / contentRect.height

      const steps = 80
      const xF = springKeyframes(dx, 0, springOptions, steps)
      const yF = springKeyframes(dy, 0, springOptions, steps)
      const sxF = springKeyframes(sx, 1, springOptions, steps)
      const syF = springKeyframes(sy, 1, springOptions, steps)
      const maxLen = Math.max(xF.length, yF.length, sxF.length, syF.length)

      const keyframes: Keyframe[] = Array.from({ length: maxLen }, (_, i) => ({
        transform: `translate(${xF[Math.min(i, xF.length - 1)]}px, ${yF[Math.min(i, yF.length - 1)]}px) scale(${sxF[Math.min(i, sxF.length - 1)]}, ${syF[Math.min(i, syF.length - 1)]})`,
        opacity: `${Math.min(1, (i / maxLen) * 4)}`,
      }))

      contentEl.style.transformOrigin = 'top left'
      const duration = maxLen * (1000 / 60)
      contentEl.animate(keyframes, { duration, easing: 'linear', fill: 'forwards' })

      backdropRef.value?.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: Math.min(duration, 300), easing: 'ease-out', fill: 'forwards' },
      )
    })
  })
})

// Close animation
function handleClose() {
  if (closing) return
  closing = true

  const triggerEl = triggerRef.value
  const wrapperEl = contentWrapperRef.value
  if (!triggerEl || !wrapperEl) {
    setIsOpen(false); visible.value = false; closing = false; return
  }

  const contentEl = wrapperEl.querySelector<HTMLElement>('[data-morphing-content]')
  if (!contentEl) {
    setIsOpen(false); visible.value = false; closing = false; return
  }

  const triggerRect = triggerEl.getBoundingClientRect()
  const contentRect = contentEl.getBoundingClientRect()

  const dx = contentRect.left - triggerRect.left
  const dy = contentRect.top - triggerRect.top
  const sx = contentRect.width / triggerRect.width
  const sy = contentRect.height / triggerRect.height

  triggerEl.style.visibility = 'visible'
  triggerEl.style.zIndex = '9999'
  triggerEl.style.transformOrigin = 'top left'

  const steps = 60
  const xF = springKeyframes(dx, 0, springOptions, steps)
  const yF = springKeyframes(dy, 0, springOptions, steps)
  const sxF = springKeyframes(sx, 1, springOptions, steps)
  const syF = springKeyframes(sy, 1, springOptions, steps)
  const maxLen = Math.max(xF.length, yF.length, sxF.length, syF.length)
  const duration = maxLen * (1000 / 60)

  const triggerKeyframes: Keyframe[] = Array.from({ length: maxLen }, (_, i) => ({
    transform: `translate(${xF[Math.min(i, xF.length - 1)]}px, ${yF[Math.min(i, yF.length - 1)]}px) scale(${sxF[Math.min(i, sxF.length - 1)]}, ${syF[Math.min(i, syF.length - 1)]})`,
  }))

  const triggerAnim = triggerEl.animate(triggerKeyframes, { duration, easing: 'linear', fill: 'forwards' })

  contentEl.animate(
    [{ opacity: 1 }, { opacity: 0 }],
    { duration: duration * 0.3, easing: 'ease-out', fill: 'forwards' },
  )

  backdropRef.value?.animate(
    [{ opacity: 1 }, { opacity: 0 }],
    { duration: duration * 0.5, easing: 'ease-out', fill: 'forwards' },
  )

  triggerAnim.onfinish = () => {
    triggerEl.style.zIndex = ''
    triggerEl.style.transformOrigin = ''
    triggerEl.style.visibility = ''
    setIsOpen(false)
    visible.value = false
    closing = false
  }
}

// Keyboard + body scroll lock
watch(isOpen, (val) => {
  if (val) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isOpen.value) handleClose()
}

watch(isOpen, (val) => {
  if (val) document.addEventListener('keydown', onKeyDown)
  else document.removeEventListener('keydown', onKeyDown)
})

// Expose close for child components
defineExpose({ handleClose })

onUnmounted(() => {
  document.removeEventListener('keydown', onKeyDown)
  document.body.style.overflow = ''
})
</script>
```

- [ ] **Step 4: Create MorphingDialogContent.vue**

```vue
<template>
  <div
    data-morphing-content
    :class="['pointer-events-auto overflow-hidden', className]"
    :style="style"
    role="dialog"
    aria-modal="true"
    @click.stop
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  className?: string
  style?: Record<string, string>
}>()
</script>
```

- [ ] **Step 5: Create simple sub-components**

**MorphingDialogImage.vue:**

```vue
<template>
  <img :src="src" :alt="alt" :class="className" :style="style" />
</template>

<script setup lang="ts">
defineProps<{
  src: string
  alt: string
  className?: string
  style?: Record<string, string>
}>()
</script>
```

**MorphingDialogTitle.vue:**

```vue
<template>
  <div :class="className"><slot /></div>
</template>

<script setup lang="ts">
defineProps<{ className?: string }>()
</script>
```

**MorphingDialogSubtitle.vue:**

```vue
<template>
  <div :class="className"><slot /></div>
</template>

<script setup lang="ts">
defineProps<{ className?: string }>()
</script>
```

**MorphingDialogDescription.vue:**

```vue
<template>
  <div :class="className"><slot /></div>
</template>

<script setup lang="ts">
defineProps<{ className?: string }>()
</script>
```

**MorphingDialogClose.vue:**

```vue
<template>
  <button
    @click="handleClose"
    type="button"
    aria-label="Close dialog"
    :class="['pointer-events-auto absolute top-6 right-6', className]"
  >
    <slot>
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
    </slot>
  </button>
</template>

<script setup lang="ts">
import { inject } from 'vue'
import { MorphingDialogKey, type MorphingDialogContext } from './MorphingDialog.vue'

defineProps<{ className?: string }>()

const { setIsOpen } = inject(MorphingDialogKey) as MorphingDialogContext

function handleClose() {
  // Dispatch event so container can run close animation
  document.dispatchEvent(new CustomEvent('morphing-dialog-close'))
}
</script>
```

- [ ] **Step 6: Update MorphingDialogContainer to listen for close event**

In `MorphingDialogContainer.vue`, add the custom event listener alongside the Escape key handler. In the `watch(isOpen, ...)` that adds keydown, also add:

```ts
function onCloseEvent() { handleClose() }

watch(isOpen, (val) => {
  if (val) {
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('morphing-dialog-close', onCloseEvent)
  } else {
    document.removeEventListener('keydown', onKeyDown)
    document.removeEventListener('morphing-dialog-close', onCloseEvent)
  }
})
```

- [ ] **Step 7: Verify build**

```bash
cd /Users/laurinfrank/Library/CloudStorage/Dropbox/Code/Web/cs2-weaponpaints-vue && npm run build
```

---

### Task 14: Demo page + route

**Files:**
- Create: `src/views/MotionDemoView.vue`
- Modify: `src/router/index.ts`

- [ ] **Step 1: Create MotionDemoView.vue**

Create a demo page that showcases all 11 components with interactive controls, matching the React demo page layout.

```vue
<template>
  <div class="mx-auto max-w-5xl px-6 py-12">
    <h1 class="mb-2 text-3xl font-bold">Vue Motion Primitives</h1>
    <p class="mb-12 text-white/40">Ported from React clones — no animation library</p>

    <!-- TextEffect -->
    <section class="mb-12 rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 class="mb-1 text-xl font-semibold">TextEffect</h2>
      <p class="mb-4 text-sm text-white/40">Per word/char/line animations with presets</p>
      <div class="mb-4 flex flex-wrap gap-2">
        <button
          v-for="p in (['blur','fade-in-blur','scale','fade','slide'] as const)"
          :key="p"
          @click="effectPreset = p; effectTrigger = false; setTimeout(() => effectTrigger = true, 50)"
          :class="['rounded px-3 py-1 text-xs transition', effectPreset === p ? 'bg-white text-black' : 'bg-white/10 text-white/60 hover:bg-white/15']"
        >{{ p }}</button>
      </div>
      <div class="mb-4 flex gap-2">
        <button
          v-for="p in (['word','char','line'] as const)"
          :key="p"
          @click="effectPer = p; effectTrigger = false; setTimeout(() => effectTrigger = true, 50)"
          :class="['rounded px-3 py-1 text-xs transition', effectPer === p ? 'bg-white text-black' : 'bg-white/10 text-white/60 hover:bg-white/15']"
        >per {{ p }}</button>
      </div>
      <div class="min-h-12">
        <TextEffect :text="'The quick brown fox jumps over the lazy dog'" :per="effectPer" :preset="effectPreset" :trigger="effectTrigger" />
      </div>
      <button @click="effectTrigger = false; setTimeout(() => effectTrigger = true, 50)" class="mt-4 rounded bg-white/10 px-4 py-2 text-sm text-white/60 hover:bg-white/15">Replay</button>
    </section>

    <!-- TextMorph -->
    <section class="mb-12 rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 class="mb-1 text-xl font-semibold">TextMorph</h2>
      <p class="mb-4 text-sm text-white/40">Morphs shared letters between words</p>
      <div class="flex items-center gap-6">
        <div class="min-w-[200px] text-2xl font-semibold">
          <TextMorph :text="morphWords[morphIndex]" />
        </div>
        <button @click="morphIndex = (morphIndex + 1) % morphWords.length" class="rounded bg-white/10 px-4 py-2 text-sm text-white/60 hover:bg-white/15">Next Word</button>
      </div>
    </section>

    <!-- TextShimmer -->
    <section class="mb-12 rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 class="mb-1 text-xl font-semibold">TextShimmer</h2>
      <p class="mb-4 text-sm text-white/40">Shimmer gradient effect on text</p>
      <TextShimmer text="Shimmer with default settings" class-name="text-xl font-medium" :duration="2" />
    </section>

    <!-- TextScramble -->
    <section class="mb-12 rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 class="mb-1 text-xl font-semibold">TextScramble</h2>
      <p class="mb-4 text-sm text-white/40">Cryptographic character cycling</p>
      <TextScramble text="The quick brown fox" class-name="text-xl font-mono" :trigger="scrambleTrigger" />
      <button @click="scrambleTrigger = false; setTimeout(() => scrambleTrigger = true, 50)" class="mt-4 rounded bg-white/10 px-4 py-2 text-sm text-white/60 hover:bg-white/15">Scramble Again</button>
    </section>

    <!-- TextRoll -->
    <section class="mb-12 rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 class="mb-1 text-xl font-semibold">TextRoll</h2>
      <p class="mb-4 text-sm text-white/40">Per-character 3D rotation</p>
      <div class="text-2xl font-semibold" :key="rollKey">
        <TextRoll text="Hello World" />
      </div>
      <button @click="rollKey++" class="mt-4 rounded bg-white/10 px-4 py-2 text-sm text-white/60 hover:bg-white/15">Replay</button>
    </section>

    <!-- TextLoop -->
    <section class="mb-12 rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 class="mb-1 text-xl font-semibold">TextLoop</h2>
      <p class="mb-4 text-sm text-white/40">Rotating text cycling</p>
      <p class="text-xl">
        Build
        <TextLoop class-name="text-blue-400 font-semibold" :interval="2">
          <span>innovative</span>
          <span>powerful</span>
          <span>beautiful</span>
          <span>seamless</span>
          <span>modern</span>
        </TextLoop>
        websites
      </p>
    </section>

    <!-- TextShimmerWave -->
    <section class="mb-12 rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 class="mb-1 text-xl font-semibold">TextShimmerWave</h2>
      <p class="mb-4 text-sm text-white/40">Wave shimmer with 3D transforms</p>
      <TextShimmerWave text="Shimmer wave effect" class-name="text-xl font-medium" :duration="1" />
    </section>

    <!-- AnimatedNumber -->
    <section class="mb-12 rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 class="mb-1 text-xl font-semibold">AnimatedNumber</h2>
      <p class="mb-4 text-sm text-white/40">Spring-based number animation</p>
      <div class="flex items-center gap-6">
        <AnimatedNumber :value="animatedNum" class-name="text-4xl font-bold tabular-nums" :spring-options="{ stiffness: 200, damping: 20, mass: 0.5 }" />
        <div class="flex gap-2">
          <button @click="animatedNum -= 100" class="rounded bg-white/10 px-4 py-2 text-sm text-white/60 hover:bg-white/15">-100</button>
          <button @click="animatedNum += 100" class="rounded bg-white/10 px-4 py-2 text-sm text-white/60 hover:bg-white/15">+100</button>
        </div>
      </div>
    </section>

    <!-- SlidingNumber -->
    <section class="mb-12 rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 class="mb-1 text-xl font-semibold">SlidingNumber</h2>
      <p class="mb-4 text-sm text-white/40">Digit-by-digit sliding</p>
      <div class="flex items-center gap-6">
        <div class="text-4xl font-bold">
          <SlidingNumber :value="slidingNum" />
        </div>
        <div class="flex gap-2">
          <button @click="slidingNum--" class="rounded bg-white/10 px-4 py-2 text-sm text-white/60 hover:bg-white/15">-1</button>
          <button @click="slidingNum++" class="rounded bg-white/10 px-4 py-2 text-sm text-white/60 hover:bg-white/15">+1</button>
          <button @click="slidingNum = Math.floor(Math.random() * 10000)" class="rounded bg-white/10 px-4 py-2 text-sm text-white/60 hover:bg-white/15">Random</button>
        </div>
      </div>
    </section>

    <!-- BorderTrail -->
    <section class="mb-12 rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 class="mb-1 text-xl font-semibold">BorderTrail</h2>
      <p class="mb-4 text-sm text-white/40">Animated trail following the border</p>
      <div class="flex flex-wrap gap-6">
        <div class="relative rounded-xl bg-white/5 border border-white/10 px-6 py-4">
          <BorderTrail class-name="bg-linear-to-l from-blue-200 via-blue-500 to-blue-200" :size="60" :duration="4" />
          <span class="text-sm text-white/60">Default trail</span>
        </div>
        <div class="relative rounded-full bg-white/5 border border-white/10 px-6 py-4">
          <BorderTrail class-name="bg-linear-to-l from-green-200 via-green-500 to-green-200" :size="40" :duration="3" />
          <span class="text-sm text-white/60">Pill shape</span>
        </div>
      </div>
    </section>

    <!-- MorphingDialog -->
    <section class="mb-12 rounded-xl border border-white/10 bg-white/5 p-6">
      <h2 class="mb-1 text-xl font-semibold">MorphingDialog</h2>
      <p class="mb-4 text-sm text-white/40">Card morphs into detailed view</p>
      <MorphingDialog :transition="{ stiffness: 200, damping: 24 }">
        <MorphingDialogTrigger
          :style="{ borderRadius: '12px' }"
          class-name="flex max-w-[270px] flex-col overflow-hidden border border-white/10 bg-white/5"
        >
          <MorphingDialogImage
            src="https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&h=300&fit=crop"
            alt="Lamp"
            class-name="h-48 w-full object-cover"
          />
          <div class="flex grow flex-row items-end justify-between px-3 py-2">
            <div>
              <MorphingDialogTitle class-name="text-white">EB27</MorphingDialogTitle>
              <MorphingDialogSubtitle class-name="text-white/40">Edouard Wilfrid Buquet</MorphingDialogSubtitle>
            </div>
          </div>
        </MorphingDialogTrigger>
        <MorphingDialogContainer>
          <MorphingDialogContent
            :style="{ borderRadius: '24px' }"
            class-name="pointer-events-auto relative flex h-auto w-full flex-col overflow-hidden border border-white/10 bg-zinc-900 sm:w-[500px]"
          >
            <MorphingDialogImage
              src="https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&h=600&fit=crop"
              alt="Lamp"
              class-name="h-full w-full"
            />
            <div class="p-6">
              <MorphingDialogTitle class-name="text-2xl text-white">EB27</MorphingDialogTitle>
              <MorphingDialogSubtitle class-name="text-white/40">Edouard Wilfrid Buquet</MorphingDialogSubtitle>
              <MorphingDialogDescription>
                <p class="mt-2 text-white/40">A classic desk lamp designed in 1925, handcrafted from nickel-plated brass and aluminum.</p>
              </MorphingDialogDescription>
            </div>
            <MorphingDialogClose class-name="text-white" />
          </MorphingDialogContent>
        </MorphingDialogContainer>
      </MorphingDialog>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TextEffect from '@/components/motion/TextEffect.vue'
import TextMorph from '@/components/motion/TextMorph.vue'
import TextShimmer from '@/components/motion/TextShimmer.vue'
import TextScramble from '@/components/motion/TextScramble.vue'
import TextRoll from '@/components/motion/TextRoll.vue'
import TextLoop from '@/components/motion/TextLoop.vue'
import TextShimmerWave from '@/components/motion/TextShimmerWave.vue'
import AnimatedNumber from '@/components/motion/AnimatedNumber.vue'
import SlidingNumber from '@/components/motion/SlidingNumber.vue'
import BorderTrail from '@/components/motion/BorderTrail.vue'
import MorphingDialog from '@/components/motion/MorphingDialog.vue'
import MorphingDialogTrigger from '@/components/motion/MorphingDialogTrigger.vue'
import MorphingDialogContainer from '@/components/motion/MorphingDialogContainer.vue'
import MorphingDialogContent from '@/components/motion/MorphingDialogContent.vue'
import MorphingDialogImage from '@/components/motion/MorphingDialogImage.vue'
import MorphingDialogTitle from '@/components/motion/MorphingDialogTitle.vue'
import MorphingDialogSubtitle from '@/components/motion/MorphingDialogSubtitle.vue'
import MorphingDialogDescription from '@/components/motion/MorphingDialogDescription.vue'
import MorphingDialogClose from '@/components/motion/MorphingDialogClose.vue'

const effectPreset = ref<'blur' | 'fade-in-blur' | 'scale' | 'fade' | 'slide'>('fade-in-blur')
const effectPer = ref<'word' | 'char' | 'line'>('word')
const effectTrigger = ref(true)

const morphWords = ['Continue', 'Confirm', 'Done', 'Submit']
const morphIndex = ref(0)

const scrambleTrigger = ref(true)
const rollKey = ref(0)
const animatedNum = ref(1000)
const slidingNum = ref(42)
</script>
```

- [ ] **Step 2: Add route**

In `src/router/index.ts`, add:

```ts
{
  path: '/motion',
  name: 'motion-demo',
  component: () => import('../views/MotionDemoView.vue'),
}
```

- [ ] **Step 3: Verify full build**

```bash
cd /Users/laurinfrank/Library/CloudStorage/Dropbox/Code/Web/cs2-weaponpaints-vue && npm run build
```

---

## Self-Review

**Spec coverage:**
- TextEffect: Task 8 ✓ (5 presets, 3 per modes, trigger, delay, speed, callbacks)
- TextMorph: Task 10 ✓ (FLIP animation, spring keyframes)
- TextShimmer: Task 5 ✓ (CSS keyframe, duration, spread)
- TextScramble: Task 3 ✓ (nullable state pattern, duration, speed, characterSet, trigger)
- TextRoll: Task 7 ✓ (WAAPI 3D rotation, configurable delays)
- TextLoop: Task 9 ✓ (slot-based, interval, trigger, transition)
- TextShimmerWave: Task 6 ✓ (CSS keyframe, all distance/scale/rotation props)
- AnimatedNumber: Task 11 ✓ (custom spring, springOptions)
- SlidingNumber: Task 12 ✓ (per-digit spring animation, decimal support)
- MorphingDialog: Task 13 ✓ (9 sub-components, FLIP open/close, portal, keyboard, a11y)
- BorderTrail: Task 4 ✓ (WAAPI offset-path)
- spring.ts utility: Task 1 ✓
- useClickOutside: Task 2 ✓
- Demo page: Task 14 ✓

**Placeholder scan:** No TBD/TODO found. All tasks have complete code.

**Type consistency:** Props use Vue's `withDefaults(defineProps<>())` pattern throughout. SpringOptions type used consistently. All emit types defined.
