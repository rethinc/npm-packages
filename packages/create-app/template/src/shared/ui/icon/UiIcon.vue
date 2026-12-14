<script setup lang="ts">
import { icons, type Icon } from './icons'

const { icon, variant = 'default' } = defineProps<{
  icon: Icon
  variant?: 'default' | 'inline'
}>()
</script>

<template>
  <component :is="icons[icon]" :class="variant" aria-hidden="true" />
</template>

<style scoped>
:where(.default) {
  width: var(--size-element);
  height: var(--size-element);
}

.inline {
  display: inline;
  width: 1em;
  height: 1em;
  vertical-align: var(--font-baseline-shift);
}
</style>
