<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Trophy } from '@lucide/vue'
import CountryFlag from '@/components/common/CountryFlag.vue'
import type { ConstructorStanding, DriverStanding } from '@/api/jolpica'
import { teamColorById } from '@/utils/teams'

const props = defineProps<{
  season: string
  drivers: DriverStanding[]
  constructors: ConstructorStanding[]
}>()

const champion = computed(() => props.drivers[0])
const runnerUp = computed(() => props.drivers[1])
const constructorsChampion = computed(() => props.constructors[0])

const championTeam = computed(() => {
  const teams = champion.value?.Constructors ?? []
  return teams[teams.length - 1]
})
const teamColor = computed(() => teamColorById(championTeam.value?.constructorId))

const margin = computed(() =>
  champion.value && runnerUp.value
    ? Number(champion.value.points) - Number(runnerUp.value.points)
    : undefined,
)
</script>

<template>
  <section
    v-if="champion"
    class="relative overflow-hidden border border-surface-200 bg-surface-0 p-6 chamfer sm:p-8 dark:border-surface-800 dark:bg-surface-900"
    :style="{ '--team': teamColor }"
    aria-labelledby="champion-title"
  >
    <div
      class="pointer-events-none absolute inset-y-0 -right-16 w-2/3 -skew-x-12 bg-(--team) opacity-15 sm:-right-8 sm:w-1/2"
      aria-hidden="true"
    />

    <div class="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
      <div class="flex flex-col gap-3">
        <p
          class="inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.2em] text-muted-color uppercase"
        >
          <Trophy class="size-4 text-amber-500" aria-hidden="true" />
          Campeão mundial {{ season }}
        </p>
        <h2
          id="champion-title"
          class="font-display text-5xl leading-[0.9] font-bold text-surface-900 italic sm:text-7xl dark:text-surface-0"
        >
          <RouterLink
            :to="{ name: 'driver', params: { driverId: champion.Driver.driverId } }"
            class="hover:underline"
          >
            {{ champion.Driver.givenName }}
            <span class="block font-extrabold uppercase">{{ champion.Driver.familyName }}</span>
          </RouterLink>
        </h2>
        <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-color">
          <span class="inline-flex items-center gap-2">
            <CountryFlag :nationality="champion.Driver.nationality" />
            <span class="size-2.5 rounded-full bg-(--team) dark:hidden" aria-hidden="true" />
            <span class="font-semibold text-surface-900 dark:text-(--team)">
              {{ championTeam?.name }}
            </span>
          </span>
          <span v-if="margin !== undefined && runnerUp">
            <span class="hidden sm:inline" aria-hidden="true">· </span>{{ margin }} pontos à frente
            de {{ runnerUp.Driver.familyName }}
          </span>
        </p>
        <dl class="mt-2 flex gap-6">
          <div>
            <dt class="font-display text-xs tracking-[0.2em] text-muted-color uppercase">Pontos</dt>
            <dd class="num text-4xl text-surface-900 dark:text-surface-0">
              {{ champion.points }}
            </dd>
          </div>
          <div>
            <dt class="font-display text-xs tracking-[0.2em] text-muted-color uppercase">
              Vitórias
            </dt>
            <dd class="num text-4xl text-surface-900 dark:text-surface-0">
              {{ champion.wins }}
            </dd>
          </div>
        </dl>
      </div>

      <div
        v-if="constructorsChampion"
        class="flex items-center gap-4 border-l-4 bg-surface-50/80 p-4 backdrop-blur chamfer-sm dark:bg-surface-950/60"
        :style="{ borderLeftColor: teamColorById(constructorsChampion.Constructor.constructorId) }"
      >
        <div>
          <p class="font-display text-xs font-semibold tracking-[0.2em] text-muted-color uppercase">
            Campeã de construtores
          </p>
          <p class="font-display text-2xl font-bold text-surface-900 uppercase dark:text-surface-0">
            {{ constructorsChampion.Constructor.name }}
          </p>
          <p class="text-sm text-muted-color tabular-nums">
            {{ constructorsChampion.points }} pts · {{ constructorsChampion.wins }} vitórias
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
