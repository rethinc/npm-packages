<script setup lang="ts">
import { ref } from 'vue'

import type { NavigationEntry } from './navigationEntry'
import NavigationTree from './NavigationTree.vue'

defineProps<{ navigation: NavigationEntry[] }>()

const showOverlay = ref(false)

const onClickExamples = () => {
  showOverlay.value = true
}

const onClickClose = () => {
  showOverlay.value = false
}
</script>

<template>
  <div class="examples-navigation">
    <button class="button" @click="onClickExamples">Examples</button>
    <div v-if="showOverlay" class="examples-list-overlay" @click="onClickClose">
      <div class="header">
        <button class="button" @click="onClickClose">Close</button>
      </div>
      <NavigationTree :entries="navigation" />
    </div>
  </div>
</template>

<style scoped>
* {
  all: revert;
  font-family: sans-serif;
}

.examples-navigation {
  --color-font-primary: oklch(100% 0 0);
  --color-font-secondary: oklch(73.8% 0 0);
  --color-font-highlight: oklch(72.5% 0.135 246);
  --color-highlight: oklch(33.1% 0.042 245);
  --color-background-overlay: oklch(20.3% 0.008 248 / 98%);
  --color-background-secondary: oklch(28.5% 0.013 243);

  position: absolute;
  z-index: 2147483647;
}

.button {
  border: none;
  border-radius: 16px;
  padding: 4px 12px;
  color: var(--color-font-primary);
  background-color: var(--color-background-secondary);
  position: fixed;
  right: 4px;
  bottom: 4px;
}

.button:hover {
  background-color: var(--color-highlight);
}

.examples-list-overlay {
  display: flex;
  flex-direction: column;
  color: inherit;
  background-color: var(--color-background-overlay);
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  overflow-y: auto;
}

.header {
  padding: 8px;
  display: flex;
  flex-direction: row-reverse;
  align-items: end;
  align-content: end;
}
</style>
