<script lang="ts">
import {
  defineComponent,
  ref,
  computed,
  watch,
  provide,
  inject,
  onMounted,
  onUnmounted,
  h,
  Teleport,
  type InjectionKey,
  type Ref,
  type PropType,
  nextTick,
} from 'vue'

// ---------------------------------------------------------------------------
// Spring keyframes engine (self-contained, no external dependencies)
// ---------------------------------------------------------------------------

type SpringOptions = {
  stiffness?: number
  damping?: number
  mass?: number
}

function springKeyframes(
  from: number,
  to: number,
  options: SpringOptions = {},
  steps = 60,
): number[] {
  const { stiffness = 280, damping = 18, mass = 0.3 } = options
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

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function nextFrame(fn: () => void) {
  if (typeof document !== 'undefined' && document.hidden) {
    setTimeout(fn, 32)
  } else {
    requestAnimationFrame(() => requestAnimationFrame(fn))
  }
}

// ---------------------------------------------------------------------------
// Context (provide/inject)
// ---------------------------------------------------------------------------

type MorphingDialogContext = {
  isOpen: Ref<boolean>
  setIsOpen: (val: boolean) => void
  triggerRef: Ref<HTMLDivElement | null>
  springOptions: Ref<SpringOptions>
}

const MorphingDialogKey = Symbol(
  'MorphingDialog',
) as InjectionKey<MorphingDialogContext>

function useMorphingDialog(): MorphingDialogContext {
  const ctx = inject(MorphingDialogKey)
  if (!ctx) throw new Error('useMorphingDialog must be used within MorphingDialog')
  return ctx
}

// ---------------------------------------------------------------------------
// Root component
// ---------------------------------------------------------------------------

export const MorphingDialog = defineComponent({
  name: 'MorphingDialog',
  props: {
    transition: {
      type: Object as PropType<SpringOptions>,
      default: undefined,
    },
  },
  setup(props, { slots }) {
    const isOpen = ref(false)
    const triggerRef = ref<HTMLDivElement | null>(null)

    const springOptions = computed<SpringOptions>(() => ({
      stiffness: 200,
      damping: 24,
      mass: 0.8,
      ...props.transition,
    }))

    const setIsOpen = (val: boolean) => {
      isOpen.value = val
    }

    provide(MorphingDialogKey, {
      isOpen,
      setIsOpen,
      triggerRef,
      springOptions,
    })

    return () => slots.default?.()
  },
})

// ---------------------------------------------------------------------------
// Trigger
// ---------------------------------------------------------------------------

export const MorphingDialogTrigger = defineComponent({
  name: 'MorphingDialogTrigger',
  props: {
    class: { type: String, default: '' },
  },
  setup(props, { slots }) {
    const { setIsOpen, isOpen, triggerRef } = useMorphingDialog()

    return () =>
      h(
        'div',
        {
          ref: triggerRef,
          class: ['relative cursor-pointer', props.class].filter(Boolean).join(' '),
          style: isOpen.value ? { visibility: 'hidden' } : undefined,
          onClick: () => setIsOpen(true),
          onKeydown: (e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setIsOpen(true)
            }
          },
          role: 'button',
          tabindex: 0,
          'aria-haspopup': 'dialog',
          'aria-expanded': isOpen.value,
        },
        slots.default?.(),
      )
  },
})

// ---------------------------------------------------------------------------
// Container (portal + backdrop + animations)
// ---------------------------------------------------------------------------

export const MorphingDialogContainer = defineComponent({
  name: 'MorphingDialogContainer',
  setup(_, { slots }) {
    const { isOpen, setIsOpen, triggerRef, springOptions } = useMorphingDialog()
    const contentWrapperRef = ref<HTMLDivElement | null>(null)
    const backdropRef = ref<HTMLDivElement | null>(null)
    const mounted = ref(false)
    const visible = ref(false)
    let closing = false

    onMounted(() => {
      mounted.value = true
    })

    // Open animation
    watch(
      () => isOpen.value,
      (open) => {
        if (!open || !mounted.value) return
        visible.value = true

        nextFrame(() => {
          const triggerEl = triggerRef.value
          const wrapperEl = contentWrapperRef.value
          if (!triggerEl || !wrapperEl) return

          const contentEl = wrapperEl.querySelector<HTMLElement>(
            '[data-morphing-content]',
          )
          if (!contentEl) return

          const triggerRect = triggerEl.getBoundingClientRect()
          const contentRect = contentEl.getBoundingClientRect()

          const dx = triggerRect.left - contentRect.left
          const dy = triggerRect.top - contentRect.top
          const scaleX = triggerRect.width / contentRect.width
          const scaleY = triggerRect.height / contentRect.height

          const opts = springOptions.value
          const steps = 80
          const xFrames = springKeyframes(dx, 0, opts, steps)
          const yFrames = springKeyframes(dy, 0, opts, steps)
          const sxFrames = springKeyframes(scaleX, 1, opts, steps)
          const syFrames = springKeyframes(scaleY, 1, opts, steps)

          const maxLen = Math.max(
            xFrames.length,
            yFrames.length,
            sxFrames.length,
            syFrames.length,
          )
          const keyframes: Keyframe[] = Array.from(
            { length: maxLen },
            (_, i) => ({
              transform: `translate(${xFrames[Math.min(i, xFrames.length - 1)]}px, ${yFrames[Math.min(i, yFrames.length - 1)]}px) scale(${sxFrames[Math.min(i, sxFrames.length - 1)]}, ${syFrames[Math.min(i, syFrames.length - 1)]})`,
              opacity: `${Math.min(1, (i / maxLen) * 4)}`,
            }),
          )

          contentEl.style.transformOrigin = 'top left'
          contentEl.animate(keyframes, {
            duration: maxLen * (1000 / 60),
            easing: 'linear',
            fill: 'forwards',
          })

          backdropRef.value?.animate(
            [{ opacity: 0 }, { opacity: 1 }],
            { duration: 200, easing: 'ease-out', fill: 'forwards' },
          )
        })
      },
    )

    // Close animation
    function handleClose() {
      if (closing) return
      closing = true

      const triggerEl = triggerRef.value
      const wrapperEl = contentWrapperRef.value
      if (!triggerEl || !wrapperEl) {
        setIsOpen(false)
        visible.value = false
        closing = false
        return
      }

      const contentEl = wrapperEl.querySelector<HTMLElement>(
        '[data-morphing-content]',
      )
      if (!contentEl) {
        setIsOpen(false)
        visible.value = false
        closing = false
        return
      }

      const triggerRect = triggerEl.getBoundingClientRect()
      const contentRect = contentEl.getBoundingClientRect()

      const dx = triggerRect.left - contentRect.left
      const dy = triggerRect.top - contentRect.top
      const scaleX = triggerRect.width / contentRect.width
      const scaleY = triggerRect.height / contentRect.height

      const opts = springOptions.value
      const steps = 60
      const xFrames = springKeyframes(0, dx, opts, steps)
      const yFrames = springKeyframes(0, dy, opts, steps)
      const sxFrames = springKeyframes(1, scaleX, opts, steps)
      const syFrames = springKeyframes(1, scaleY, opts, steps)

      const maxLen = Math.max(
        xFrames.length,
        yFrames.length,
        sxFrames.length,
        syFrames.length,
      )
      const keyframes: Keyframe[] = Array.from(
        { length: maxLen },
        (_, i) => ({
          transform: `translate(${xFrames[Math.min(i, xFrames.length - 1)]}px, ${yFrames[Math.min(i, yFrames.length - 1)]}px) scale(${sxFrames[Math.min(i, sxFrames.length - 1)]}, ${syFrames[Math.min(i, syFrames.length - 1)]})`,
          opacity: `${Math.max(0, 1 - (i / maxLen) * 2)}`,
        }),
      )

      contentEl.style.transformOrigin = 'top left'
      const anim = contentEl.animate(keyframes, {
        duration: maxLen * (1000 / 60),
        easing: 'linear',
        fill: 'forwards',
      })

      backdropRef.value?.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 200, easing: 'ease-out', fill: 'forwards' },
      )

      anim.onfinish = () => {
        setIsOpen(false)
        visible.value = false
        closing = false
      }
    }

    // Keyboard + body scroll lock + custom close event
    watch(
      () => isOpen.value,
      (open) => {
        if (open) {
          document.body.style.overflow = 'hidden'
        } else {
          document.body.style.overflow = ''
        }
      },
    )

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') handleClose()
    }
    function onCloseEvent() {
      handleClose()
    }

    onMounted(() => {
      document.addEventListener('keydown', onKeyDown)
      document.addEventListener('morphing-dialog-close', onCloseEvent)
    })

    onUnmounted(() => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('morphing-dialog-close', onCloseEvent)
    })

    return () => {
      if (!mounted.value || !visible.value) return null

      return h(Teleport, { to: 'body' }, [
        // Backdrop
        h('div', {
          ref: backdropRef,
          class: 'fixed inset-0 z-50 bg-black/40 backdrop-blur-sm',
          style: { opacity: 0 },
          onClick: handleClose,
        }),
        // Content wrapper
        h(
          'div',
          {
            ref: contentWrapperRef,
            class:
              'fixed inset-0 z-50 flex items-center justify-center pointer-events-none',
          },
          slots.default?.(),
        ),
      ])
    }
  },
})

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

export const MorphingDialogContent = defineComponent({
  name: 'MorphingDialogContent',
  props: {
    class: { type: String, default: '' },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'div',
        {
          'data-morphing-content': '',
          class: ['pointer-events-auto overflow-hidden', props.class]
            .filter(Boolean)
            .join(' '),
          role: 'dialog',
          'aria-modal': 'true',
          onClick: (e: MouseEvent) => e.stopPropagation(),
        },
        slots.default?.(),
      )
  },
})

// ---------------------------------------------------------------------------
// Image
// ---------------------------------------------------------------------------

export const MorphingDialogImage = defineComponent({
  name: 'MorphingDialogImage',
  props: {
    src: { type: String, required: true },
    alt: { type: String, required: true },
    class: { type: String, default: '' },
  },
  setup(props) {
    return () => h('img', { src: props.src, alt: props.alt, class: props.class })
  },
})

// ---------------------------------------------------------------------------
// Title
// ---------------------------------------------------------------------------

export const MorphingDialogTitle = defineComponent({
  name: 'MorphingDialogTitle',
  props: {
    class: { type: String, default: '' },
  },
  setup(props, { slots }) {
    return () => h('div', { class: props.class }, slots.default?.())
  },
})

// ---------------------------------------------------------------------------
// Subtitle
// ---------------------------------------------------------------------------

export const MorphingDialogSubtitle = defineComponent({
  name: 'MorphingDialogSubtitle',
  props: {
    class: { type: String, default: '' },
  },
  setup(props, { slots }) {
    return () => h('div', { class: props.class }, slots.default?.())
  },
})

// ---------------------------------------------------------------------------
// Description
// ---------------------------------------------------------------------------

export const MorphingDialogDescription = defineComponent({
  name: 'MorphingDialogDescription',
  props: {
    class: { type: String, default: '' },
  },
  setup(props, { slots }) {
    return () => h('div', { class: props.class }, slots.default?.())
  },
})

// ---------------------------------------------------------------------------
// Close (inline SVG X icon — no lucide dependency)
// ---------------------------------------------------------------------------

export const MorphingDialogClose = defineComponent({
  name: 'MorphingDialogClose',
  props: {
    class: { type: String, default: '' },
  },
  setup(props, { slots }) {
    function handleClick() {
      document.dispatchEvent(new CustomEvent('morphing-dialog-close'))
    }

    const xIcon = () =>
      h(
        'svg',
        {
          xmlns: 'http://www.w3.org/2000/svg',
          width: 24,
          height: 24,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 2,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        },
        [
          h('path', { d: 'M18 6 6 18' }),
          h('path', { d: 'm6 6 12 12' }),
        ],
      )

    return () =>
      h(
        'button',
        {
          onClick: handleClick,
          type: 'button',
          'aria-label': 'Close dialog',
          class: ['pointer-events-auto absolute top-6 right-6', props.class]
            .filter(Boolean)
            .join(' '),
        },
        slots.default?.() ?? [xIcon()],
      )
  },
})
</script>
