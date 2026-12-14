<script setup lang="ts">
import { useI18n } from '@/shared/i18n'

const { t } = useI18n()
</script>

<template>
  <h1>{{ t('common.page-not-found') }}</h1>
  <RouterLink :to="{ name: '/' }">{{ t('common.back-to-start') }}</RouterLink>
</template>
