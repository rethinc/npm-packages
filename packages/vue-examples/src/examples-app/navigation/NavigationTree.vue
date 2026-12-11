<script setup lang="ts">
import type { NavigationEntry } from './navigationEntry'

defineProps<{ entries: NavigationEntry[] }>()
</script>

<template>
  <ul class="examples-navigation-list">
    <li v-for="entry in entries" :key="entry.name" class="entry">
      <RouterLink v-if="'path' in entry" class="link" :to="entry.path">{{ entry.name }}</RouterLink>
      <template v-else>
        {{ entry.name }}
        <NavigationTree :entries="entry.children" />
      </template>
    </li>
  </ul>
</template>

<style scoped>
.examples-navigation-list {
  padding: 0;
  margin: 0 20px;
  list-style: none;
  color: var(--color-font-primary);
}

.entry {
  color: var(--color-font-secondary);
  padding-top: 6px;
}

.link {
  text-decoration: none;
  color: var(--color-font-primary);
}

.link:hover {
  color: var(--color-font-highlight);
}
</style>
