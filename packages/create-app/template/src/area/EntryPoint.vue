<script setup lang="ts">
import { useI18n } from '@/shared/i18n'
import { UiIcon } from '@/shared/ui'

import { add } from './add'

const { t } = useI18n()
</script>

<template>
  <h1>{{ t('common.app-name') }}</h1>
  <p>{{ t('area.did-you-know', { a: 2, b: 2, sum: add(2, 2) }) }}</p>
  <p>{{ t('area.with-love-from') }} <UiIcon class="logo" icon="rethinc" variant="inline" /></p>

  <svg class="gradients" aria-hidden="true">
    <linearGradient id="rethinc-gradient">
      <stop class="from" offset="0" />
      <stop class="to" offset="1" />
    </linearGradient>
  </svg>
</template>

<style scoped>
.logo {
  fill: url('#rethinc-gradient');
}

/* With `display: none`, browsers don't render the gradient for elements referencing it. */
.gradients {
  position: absolute;
  width: 0;
  height: 0;
}

.from {
  stop-color: var(--color-accent-from);
}

.to {
  stop-color: var(--color-accent-to);
}
</style>
