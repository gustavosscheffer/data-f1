<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { Driver } from '@/api/jolpica'

withDefaults(defineProps<{ driver: Driver; short?: boolean; shortOnMobile?: boolean }>(), {
  short: false,
  shortOnMobile: false,
})
</script>

<template>
  <RouterLink
    :to="{ name: 'driver', params: { driverId: driver.driverId } }"
    class="text-surface-900 hover:text-primary dark:text-surface-0"
  >
    <span v-if="!short" class="font-normal" :class="{ 'hidden sm:inline': shortOnMobile }">
      {{ `${driver.givenName} ` }}
    </span>
    <span class="font-bold uppercase">{{ driver.familyName }}</span>
  </RouterLink>
</template>
