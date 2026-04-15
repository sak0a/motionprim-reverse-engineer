<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'

const props = withDefaults(
  defineProps<{
    text: string
    duration?: number
    enterStagger?: number
    exitStagger?: number
    exitOffset?: number
  }>(),
  {
    duration: 0.5,
    enterStagger: 0.1,
    exitStagger: 0.1,
    exitOffset: 0.2,
  },
)

const emit = defineEmits<{
  animationComplete: []
}>()

const containerRef = ref<HTMLSpanElement | null>(null)
const letters = computed(() => props.text.split(''))

let animations: Animation[] = []

function runAnimations() {
  const container = containerRef.value
  if (!container) return

  // Cancel previous
  animations.forEach((a) => a.cancel())
  animations = []

  const enterSpans =
    container.querySelectorAll<HTMLSpanElement>('[data-enter]')
  const exitSpans =
    container.querySelectorAll<HTMLSpanElement>('[data-exit]')

  enterSpans.forEach((span, i) => {
    const anim = span.animate(
      [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(90deg)' }],
      {
        duration: props.duration * 1000,
        delay: i * props.enterStagger * 1000,
        easing: 'ease-in',
        fill: 'forwards',
      },
    )
    animations.push(anim)
  })

  exitSpans.forEach((span, i) => {
    const anim = span.animate(
      [{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }],
      {
        duration: props.duration * 1000,
        delay: (i * props.exitStagger + props.exitOffset) * 1000,
        easing: 'ease-in',
        fill: 'forwards',
      },
    )
    animations.push(anim)
  })

  // Fire complete when last exit animation finishes
  if (exitSpans.length > 0) {
    const lastAnim = animations[animations.length - 1]
    lastAnim.finished.then(() => {
      emit('animationComplete')
    })
  }
}

onMounted(() => {
  runAnimations()
})

watch(
  () => props.text,
  () => {
    // Wait a frame for DOM to update with new letters
    requestAnimationFrame(() => {
      runAnimations()
    })
  },
)

onUnmounted(() => {
  animations.forEach((a) => a.cancel())
})
</script>

<template>
  <span ref="containerRef">
    <span
      v-for="(letter, i) in letters"
      :key="i"
      class="relative inline-block [perspective:10000px] [transform-style:preserve-3d] [width:auto]"
      aria-hidden="true"
    >
      <span
        data-enter
        class="absolute inline-block [backface-visibility:hidden] [transform-origin:50%_25%]"
      >
        {{ letter === ' ' ? '\u00A0' : letter }}
      </span>
      <span
        data-exit
        class="absolute inline-block [backface-visibility:hidden] [transform-origin:50%_100%]"
        :style="{ transform: 'rotateX(90deg)' }"
      >
        {{ letter === ' ' ? '\u00A0' : letter }}
      </span>
      <span class="invisible">
        {{ letter === ' ' ? '\u00A0' : letter }}
      </span>
    </span>
    <span class="sr-only">{{ text }}</span>
  </span>
</template>
