<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowLeftRight, CalendarDays, Trophy, User } from '@lucide/vue'
import { useDriversStore } from '@/stores/drivers'
import SectionTitle from '@/components/common/SectionTitle.vue'

const shortcuts = [
  { to: { name: 'compare' }, label: 'Comparar pilotos', icon: ArrowLeftRight },
  { to: { name: 'standings' }, label: 'Classificação', icon: Trophy },
  { to: { name: 'calendar' }, label: 'Calendário', icon: CalendarDays },
]

const driversStore = useDriversStore()
</script>

<template>
  <section class="flex flex-col gap-3" aria-labelledby="shortcuts-title">
    <SectionTitle id="shortcuts-title">Atalhos</SectionTitle>
    <div class="flex flex-wrap gap-2">
      <RouterLink
        v-for="item in shortcuts"
        :key="item.label"
        :to="item.to"
        class="inline-flex items-center gap-2 border border-surface-200 px-4 py-2 font-display text-base font-semibold tracking-wide uppercase chamfer-sm hover:border-primary hover:text-primary dark:border-surface-700"
      >
        <component :is="item.icon" class="size-4" aria-hidden="true" />
        {{ item.label }}
      </RouterLink>
      <RouterLink
        v-for="driver in driversStore.recentDrivers"
        :key="driver.driverId"
        :to="{ name: 'driver', params: { driverId: driver.driverId } }"
        class="inline-flex items-center gap-2 bg-surface-100 px-4 py-2 font-display text-base font-semibold tracking-wide uppercase chamfer-sm hover:text-primary dark:bg-surface-800"
      >
        <User class="size-4" aria-hidden="true" />
        {{ driver.givenName }} {{ driver.familyName }}
      </RouterLink>
    </div>
  </section>
</template>
