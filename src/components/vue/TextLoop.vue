<script setup lang="ts">
import { ref, watch, onUnmounted, computed } from 'vue'

const props = withDefaults(
  defineProps<{
    items: string[]
    interval?: number
    transitionDuration?: number
    trigger?: boolean
  }>(),
  {
    interval: 2,
    transitionDuration: 0.3,
    trigger: true,
  },
)

const emit = defineEmits<{
  indexChange: [index: number]
}>()

const currentIndex = ref(0)
const exitingIndex = ref<number | null>(null)
const phase = ref<'idle' | 'transitioning'>('idle')

const durMs = computed(() => props.transitionDuration * 1000)
const transitionStyle = computed(
  () => `transform ${durMs.value}ms ease, opacity ${durMs.value}ms ease`,
)

let intervalTimer: ReturnType<typeof setInterval> | null = null
let transitionTimeout: ReturnType<typeof setTimeout> | null = null

function doTransition() {
  phase.value = 'transitioning'
  exitingIndex.value = currentIndex.value
  const next = (currentIndex.value + 1) % props.items.length
  currentIndex.value = next
  emit('indexChange', next)

  transitionTimeout = setTimeout(() => {
    exitingIndex.value = null
    phase.value = 'idle'
    transitionTimeout = null
  }, durMs.value)
}

function startLoop() {
  stopLoop()
  if (!props.trigger) return
  intervalTimer = setInterval(doTransition, props.interval * 1000)
}

function stopLoop() {
  if (intervalTimer !== null) {
    clearInterval(intervalTimer)
    intervalTimer = null
  }
  if (transitionTimeout !== null) {
    clearTimeout(transitionTimeout)
    transitionTimeout = null
  }
}

watch(
  () => props.trigger,
  (val) => {
    if (val) startLoop()
    else stopLoop()
  },
  { immediate: true },
)

watch(
  () => props.interval,
  () => {
    if (props.trigger) startLoop()
  },
)

onUnmounted(() => {
  stopLoop()
})
</script>

<template>
  <div class="relative inline-block whitespace-nowrap">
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
      {{ items[exitingIndex] }}
    </div>

    <!-- Current element -->
    <div
      :style="{
        transition:
          phase === 'transitioning' ? transitionStyle : 'none',
        transform: 'translateY(0)',
        opacity: 1,
      }"
    >
      {{ items[currentIndex] }}
    </div>

    <!-- Invisible spacer to maintain width -->
    <div
      v-if="phase === 'transitioning' && exitingIndex !== null"
      :style="{ visibility: 'hidden', position: 'absolute' }"
    >
      {{ items[exitingIndex] }}
    </div>
  </div>
</template>
