<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowLeftRight, CalendarDays, House, Trophy } from '@lucide/vue'
import { useDriversStore } from '@/stores/drivers'

const links = [
  { to: { name: 'home' }, label: 'Início', icon: House },
  { to: { name: 'calendar' }, label: 'Calendário', icon: CalendarDays },
  { to: { name: 'standings' }, label: 'Classificação', icon: Trophy },
  { to: { name: 'compare' }, label: 'Comparar pilotos', icon: ArrowLeftRight },
]

const driversStore = useDriversStore()
</script>

<template>
  <nav class="flex flex-col gap-1" aria-label="Principal">
    <RouterLink
      v-for="link in links"
      :key="link.label"
      :to="link.to"
      class="flex items-center gap-3 rounded-sm px-3 py-2 font-display text-base font-semibold tracking-wide text-surface-600 uppercase hover:bg-surface-200 hover:text-surface-900 dark:text-surface-300 dark:hover:bg-surface-800 dark:hover:text-surface-0"
      active-class="bg-surface-200 text-surface-900! shadow-[inset_3px_0_0_var(--p-primary-color)] dark:bg-surface-800 dark:text-surface-0!"
    >
      <component :is="link.icon" class="size-4" aria-hidden="true" />
      {{ link.label }}
    </RouterLink>
  </nav>

  <section v-if="driversStore.recentDrivers.length" aria-labelledby="recent-drivers-title">
    <h2
      id="recent-drivers-title"
      class="px-3 pb-1 font-display text-xs font-semibold tracking-[0.2em] text-muted-color uppercase"
    >
      Pilotos recentes
    </h2>
    <RouterLink
      v-for="driver in driversStore.recentDrivers"
      :key="driver.driverId"
      :to="{ name: 'driver', params: { driverId: driver.driverId } }"
      class="block truncate rounded-md px-3 py-1.5 text-sm hover:bg-surface-200 dark:hover:bg-surface-800"
      active-class="text-primary"
    >
      {{ driver.givenName }} {{ driver.familyName }}
    </RouterLink>
  </section>
</template>
