<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    text: string
    duration?: number
    spread?: number
  }>(),
  {
    duration: 2,
    spread: 2,
  },
)

const dynamicSpread = computed(() => props.text.length * props.spread)
</script>

<template>
  <p
    class="relative inline-block bg-[length:250%_100%,auto] bg-clip-text text-transparent [--base-color:#a1a1aa] [--base-gradient-color:#000] [background-repeat:no-repeat,padding-box] [--bg:linear-gradient(90deg,#0000_calc(50%-var(--spread)),var(--base-gradient-color),#0000_calc(50%+var(--spread)))] dark:[--base-color:#71717a] dark:[--base-gradient-color:#ffffff] dark:[--bg:linear-gradient(90deg,#0000_calc(50%-var(--spread)),var(--base-gradient-color),#0000_calc(50%+var(--spread)))]"
    :style="{
      '--spread': `${dynamicSpread}px`,
      backgroundImage: `var(--bg), linear-gradient(var(--base-color), var(--base-color))`,
      animation: `text-shimmer ${props.duration}s linear infinite`,
    }"
  >
    {{ text }}
  </p>
</template>

<style>
@keyframes text-shimmer {
  from {
    background-position: 100% center;
  }
  to {
    background-position: 0% center;
  }
}
</style>
