<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'

const defaultChars =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

const props = withDefaults(
  defineProps<{
    text: string
    duration?: number
    speed?: number
    characterSet?: string
    trigger?: boolean
  }>(),
  {
    duration: 0.8,
    speed: 0.04,
    characterSet: defaultChars,
    trigger: true,
  },
)

const emit = defineEmits<{
  scrambleComplete: []
}>()

const displayText = ref(props.text)
let isAnimating = false
let intervalId: ReturnType<typeof setInterval> | null = null

function scramble() {
  if (isAnimating) return
  isAnimating = true

  const steps = props.duration / props.speed
  let step = 0

  intervalId = setInterval(() => {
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
        scrambled +=
          props.characterSet[
            Math.floor(Math.random() * props.characterSet.length)
          ]
      }
    }

    displayText.value = scrambled
    step++

    if (step > steps) {
      clearInterval(intervalId!)
      intervalId = null
      displayText.value = props.text
      isAnimating = false
      emit('scrambleComplete')
    }
  }, props.speed * 1000)
}

watch(
  () => props.trigger,
  (val) => {
    if (val) scramble()
  },
  { immediate: true },
)

onUnmounted(() => {
  if (intervalId !== null) clearInterval(intervalId)
})
</script>

<template>
  <p>{{ displayText }}</p>
</template>
