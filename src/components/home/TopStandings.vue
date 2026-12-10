<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { ChevronRight } from '@lucide/vue'
import Card from '@/volt/Card.vue'
import CountryFlag from '@/components/common/CountryFlag.vue'
import SectionTitle from '@/components/common/SectionTitle.vue'
import PositionBadge from '@/components/standings/PositionBadge.vue'
import TeamBar from '@/components/common/TeamBar.vue'

export interface StandingItem {
  key: string
  position: string
  name: string
  detail: string
  points: string
  constructorId?: string
  nationality?: string
  to?: RouteLocationRaw
}

defineProps<{ title: string; items: StandingItem[] }>()
</script>

<template>
  <Card>
    <template #content>
      <div class="flex items-center justify-between pb-2">
        <SectionTitle>{{ title }}</SectionTitle>
        <RouterLink
          :to="{ name: 'standings' }"
          class="inline-flex items-center gap-0.5 text-sm font-semibold text-primary hover:underline"
        >
          Completa <ChevronRight class="size-4" aria-hidden="true" />
        </RouterLink>
      </div>
      <ol class="divide-y divide-surface-200 dark:divide-surface-800">
        <li v-for="item in items" :key="item.key" class="flex items-center gap-3 py-2">
          <PositionBadge :position="item.position" />
          <TeamBar :constructor-id="item.constructorId" class="h-8 self-center" />
          <div class="min-w-0 flex-1">
            <p class="flex items-center gap-2 truncate font-semibold">
              <CountryFlag v-if="item.nationality" :nationality="item.nationality" />
              <RouterLink
                v-if="item.to"
                :to="item.to"
                class="truncate text-surface-900 hover:text-primary hover:underline dark:text-surface-0"
              >
                {{ item.name }}
              </RouterLink>
              <span v-else class="truncate text-surface-900 dark:text-surface-0">
                {{ item.name }}
              </span>
            </p>
            <p class="truncate text-xs text-muted-color">{{ item.detail }}</p>
          </div>
          <span class="num text-xl text-surface-900 dark:text-surface-0">
            {{ item.points }}
            <span class="font-sans text-xs font-normal text-muted-color">pts</span>
          </span>
        </li>
      </ol>
    </template>
  </Card>
</template>
