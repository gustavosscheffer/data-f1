<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Activity, ListOrdered, Play } from '@lucide/vue'
import Card from '@/volt/Card.vue'
import CountryFlag from '@/components/common/CountryFlag.vue'
import RacePodium from '@/components/race/RacePodium.vue'
import type { Race, RaceResult } from '@/api/jolpica'
import { FIRST_OPENF1_SEASON } from '@/api/openf1'

const props = defineProps<{ race: Race; results: RaceResult[] }>()

const params = computed(() => ({ season: props.race.season, round: props.race.round }))

const links = computed(() => [
  { name: 'race', label: 'Resultados', icon: ListOrdered },
  ...(Number(props.race.season) >= FIRST_OPENF1_SEASON
    ? [
        { name: 'race-analysis', label: 'Análise', icon: Activity },
        { name: 'race-replay', label: 'Replay', icon: Play },
      ]
    : []),
])
</script>

<template>
  <Card class="h-full">
    <template #content>
      <div class="flex h-full flex-col gap-4">
        <div>
          <p class="font-display text-sm font-semibold tracking-[0.2em] text-primary uppercase">
            Última corrida · etapa {{ race.round }}
          </p>
          <h2
            class="flex items-center gap-2 font-display text-2xl font-bold text-surface-900 uppercase italic dark:text-surface-0"
          >
            <CountryFlag :country="race.Circuit.Location.country" />
            {{ race.raceName }}
          </h2>
        </div>

        <RacePodium v-if="results.length" :results="results" />
        <p v-else class="text-muted-color">O resultado ainda não foi publicado.</p>

        <nav class="mt-auto flex flex-wrap gap-2" aria-label="Ver a última corrida">
          <RouterLink
            v-for="link in links"
            :key="link.name"
            :to="{ name: link.name, params }"
            class="inline-flex items-center gap-2 border border-surface-200 px-3 py-1.5 font-display text-base font-semibold tracking-wide uppercase chamfer-sm hover:border-primary hover:text-primary dark:border-surface-700"
          >
            <component :is="link.icon" class="size-4" aria-hidden="true" />
            {{ link.label }}
          </RouterLink>
        </nav>
      </div>
    </template>
  </Card>
</template>
