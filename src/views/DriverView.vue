<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Card from '@/volt/Card.vue'
import Skeleton from '@/volt/Skeleton.vue'
import Tab from '@/volt/Tab.vue'
import TabList from '@/volt/TabList.vue'
import TabPanel from '@/volt/TabPanel.vue'
import TabPanels from '@/volt/TabPanels.vue'
import Tabs from '@/volt/Tabs.vue'
import AsyncState from '@/components/common/AsyncState.vue'
import CountryFlag from '@/components/common/CountryFlag.vue'
import { ExternalLink } from '@lucide/vue'
import { teamColorById } from '@/utils/teams'
import DriverRacesTable from '@/components/driver/DriverRacesTable.vue'
import DriverSeasonsTable from '@/components/driver/DriverSeasonsTable.vue'
import StatTile from '@/components/driver/StatTile.vue'
import { useQuery } from '@tanstack/vue-query'
import { driverProfileQuery } from '@/queries/f1'
import { useDriversStore } from '@/stores/drivers'
import { getAge, summarizeBySeason, summarizeCareer } from '@/utils/driverStats'

const props = defineProps<{ driverId: string }>()

const driversStore = useDriversStore()

const {
  data: profile,
  error,
  isPending,
  refetch,
} = useQuery(() => driverProfileQuery(props.driverId))

watch(
  profile,
  (current) => {
    if (current) driversStore.markAsViewed(current.driver)
  },
  { immediate: true },
)

const activeTab = ref<'seasons' | 'races'>('seasons')

const driver = computed(() => profile.value?.driver)
const career = computed(() =>
  profile.value ? summarizeCareer(profile.value.results, profile.value.sprints) : null,
)
const seasons = computed(() =>
  profile.value ? summarizeBySeason(profile.value.results, profile.value.sprints) : [],
)
const latestTeam = computed(() => {
  const results = profile.value?.results ?? []
  return results[results.length - 1]?.result.Constructor
})
const teamColor = computed(() => teamColorById(latestTeam.value?.constructorId))

const firstSeason = computed(() => seasons.value[seasons.value.length - 1]?.season)
const lastSeason = computed(() => seasons.value[0]?.season)

const birthDate = computed(() =>
  driver.value ? new Date(`${driver.value.dateOfBirth}T00:00:00`).toLocaleDateString('pt-BR') : '',
)

const tiles = computed(() => {
  const stats = career.value
  if (!stats) return []
  return [
    { label: 'Corridas', value: stats.races },
    { label: 'Vitórias', value: stats.wins },
    { label: 'Pódios', value: stats.podiums },
    { label: 'Poles', value: stats.poles, hint: 'Largadas na 1ª posição do grid' },
    { label: 'Voltas mais rápidas', value: stats.fastestLaps, hint: 'Dados a partir de 2004' },
    {
      label: 'Pontos',
      value: stats.points.toLocaleString('pt-BR'),
      hint: 'Corridas + sprints. Antes de 1991 nem todos os pontos contavam no campeonato.',
    },
  ]
})
</script>

<template>
  <div class="mx-auto flex max-w-6xl flex-col gap-6">
    <AsyncState
      :is-loading="isPending"
      :error="error"
      :is-empty="!profile"
      :empty-message="`Não encontramos o piloto “${driverId}”.`"
      @retry="refetch()"
    >
      <template #loading>
        <Skeleton height="5rem" />
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <Skeleton v-for="n in 6" :key="n" height="5.5rem" />
        </div>
        <Skeleton height="20rem" />
      </template>

      <header
        v-if="driver"
        class="flex flex-wrap items-center gap-x-5 gap-y-3 border-l-4 border-(--team) pl-4"
        :style="{ '--team': teamColor }"
      >
        <span
          v-if="driver.permanentNumber"
          class="font-display text-6xl leading-none font-extrabold text-surface-900 italic tabular-nums sm:text-7xl dark:text-(--team)"
          :aria-label="`Número ${driver.permanentNumber}`"
        >
          {{ driver.permanentNumber }}
        </span>
        <div class="min-w-0 flex-1 basis-60">
          <p
            v-if="latestTeam"
            class="font-display text-sm font-semibold tracking-[0.2em] text-muted-color uppercase dark:text-(--team)"
          >
            {{ latestTeam.name }}
          </p>
          <h1
            class="font-display text-3xl leading-none font-bold text-surface-900 italic sm:text-5xl dark:text-surface-0"
          >
            {{ driver.givenName }}
            <span class="font-extrabold uppercase">{{ driver.familyName }}</span>
            <span v-if="driver.code" class="ml-1 text-xl font-semibold text-muted-color not-italic">
              {{ driver.code }}
            </span>
          </h1>
          <p class="text-muted-color">
            <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
              <CountryFlag :nationality="driver.nationality" />
              {{ driver.nationality }}
            </span>
            · nascido em {{ birthDate }} ({{ getAge(driver.dateOfBirth) }} anos) ·
            {{ firstSeason === lastSeason ? firstSeason : `${firstSeason}–${lastSeason}` }}
          </p>
        </div>
        <a
          :href="driver.url"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 text-sm text-muted-color hover:text-primary hover:underline"
        >
          Wikipedia
          <ExternalLink class="size-3.5" aria-hidden="true" />
          <span class="sr-only">(abre em nova aba)</span>
        </a>
      </header>

      <section class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatTile v-for="tile in tiles" :key="tile.label" v-bind="tile" />
      </section>

      <Card>
        <template #content>
          <Tabs v-model:value="activeTab" scrollable>
            <TabList>
              <Tab value="seasons">Por temporada</Tab>
              <Tab value="races">Todas as corridas</Tab>
            </TabList>
            <TabPanels>
              <TabPanel value="seasons">
                <DriverSeasonsTable :seasons="seasons" />
              </TabPanel>
              <TabPanel value="races">
                <DriverRacesTable :races="profile?.results ?? []" />
              </TabPanel>
            </TabPanels>
          </Tabs>
        </template>
      </Card>
    </AsyncState>
  </div>
</template>
