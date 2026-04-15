<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    text: string
    duration?: number
    zDistance?: number
    xDistance?: number
    yDistance?: number
    spread?: number
    scaleDistance?: number
    rotateYDistance?: number
  }>(),
  {
    duration: 1,
    zDistance: 10,
    xDistance: 2,
    yDistance: -2,
    spread: 1,
    scaleDistance: 1.1,
    rotateYDistance: 10,
  },
)

const chars = computed(() => props.text.split(''))

const repeatDelay = computed(
  () => (props.text.length * 0.05) / props.spread,
)
const totalDuration = computed(() => props.duration + repeatDelay.value)
</script>

<template>
  <p
    class="relative inline-block [perspective:500px] [--base-color:#a1a1aa] [--base-gradient-color:#000] dark:[--base-color:#71717a] dark:[--base-gradient-color:#ffffff]"
    :style="{ color: 'var(--base-color)' }"
  >
    <span
      v-for="(char, i) in chars"
      :key="i"
      class="inline-block whitespace-pre [transform-style:preserve-3d]"
      :style="{
        '--sw-z': `${props.zDistance}px`,
        '--sw-x': `${props.xDistance}px`,
        '--sw-y': `${props.yDistance}px`,
        '--sw-scale': `${props.scaleDistance}`,
        '--sw-rotateY': `${props.rotateYDistance}deg`,
        animation: `shimmer-wave ${totalDuration}s ease-in-out ${(i * props.duration * (1 / props.spread)) / props.text.length}s infinite`,
      }"
    >
      {{ char }}
    </span>
  </p>
</template>

<style>
@keyframes shimmer-wave {
  0%,
  100% {
    transform: translateZ(0px) translateX(0px) translateY(0px) scale(1)
      rotateY(0deg);
    color: var(--base-color);
  }
  50% {
    transform: translateZ(var(--sw-z)) translateX(var(--sw-x))
      translateY(var(--sw-y)) scale(var(--sw-scale))
      rotateY(var(--sw-rotateY));
    color: var(--base-gradient-color);
  }
}
</style>
