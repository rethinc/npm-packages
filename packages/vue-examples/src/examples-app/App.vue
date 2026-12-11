<script setup lang="ts">
import { navigation } from './exampleRoutes'
import NavigationMenu from './navigation/NavigationMenu.vue'
</script>

<template>
  <RouterView />
  <NavigationMenu :navigation="navigation" />
</template>
