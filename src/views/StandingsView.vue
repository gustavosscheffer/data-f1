<script setup lang="ts">
import { ref, watch } from 'vue'
import Card from '@/volt/Card.vue'
import Tab from '@/volt/Tab.vue'
import TabList from '@/volt/TabList.vue'
import TabPanel from '@/volt/TabPanel.vue'
import TabPanels from '@/volt/TabPanels.vue'
import Tabs from '@/volt/Tabs.vue'
import AsyncState from '@/components/common/AsyncState.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import SeasonSelect from '@/components/common/SeasonSelect.vue'
import ConstructorStandingsTable from '@/components/standings/ConstructorStandingsTable.vue'
import DriverStandingsTable from '@/components/standings/DriverStandingsTable.vue'
import { useQuery } from '@tanstack/vue-query'
import { constructorStandingsQuery, driverStandingsQuery, seasonsQuery } from '@/queries/f1'

const FIRST_CONSTRUCTORS_SEASON = 1958

const activeTab = ref<'drivers' | 'constructors'>('drivers')
const season = ref<number>()

const { data: seasons, isPending: isLoadingSeasons } = useQuery(seasonsQuery())

watch(
  seasons,
  (list) => {
    if (list?.length && season.value === undefined) season.value = list[0]
  },
  { immediate: true },
)

const {
  data: driverStandings,
  error: driversError,
  isPending: isLoadingDrivers,
  isPlaceholderData: isDriversPlaceholder,
  refetch: reloadDrivers,
} = useQuery(() => driverStandingsQuery(season.value))

const {
  data: constructorStandings,
  error: constructorsError,
  isPending: isLoadingConstructors,
  isPlaceholderData: isConstructorsPlaceholder,
  refetch: reloadConstructors,
} = useQuery(() => constructorStandingsQuery(season.value))
</script>

<template>
  <div class="mx-auto flex max-w-5xl flex-col gap-6">
    <PageHeader
      eyebrow="Campeonato mundial"
      title="Classificação"
      subtitle="Pilotos e construtores, temporada a temporada."
    >
      <template #actions>
        <SeasonSelect v-model="season" :seasons="seasons ?? []" :loading="isLoadingSeasons" />
      </template>
    </PageHeader>

    <Card>
      <template #content>
        <Tabs v-model:value="activeTab" scrollable>
          <TabList>
            <Tab value="drivers">Pilotos</Tab>
            <Tab value="constructors">Construtores</Tab>
          </TabList>

          <TabPanels>
            <TabPanel value="drivers">
              <AsyncState
                :is-loading="isLoadingDrivers"
                :error="driversError"
                :is-empty="!driverStandings?.length"
                :empty-message="`Ainda não há resultados para a temporada ${season}.`"
                @retry="reloadDrivers()"
              >
                <DriverStandingsTable
                  :standings="driverStandings ?? []"
                  class="transition-opacity"
                  :class="{ 'opacity-50': isDriversPlaceholder }"
                />
              </AsyncState>
            </TabPanel>

            <TabPanel value="constructors">
              <AsyncState
                :is-loading="isLoadingConstructors"
                :error="constructorsError"
                :is-empty="!constructorStandings?.length"
                :empty-message="
                  season && season < FIRST_CONSTRUCTORS_SEASON
                    ? `O campeonato de construtores só começou em ${FIRST_CONSTRUCTORS_SEASON}.`
                    : `Ainda não há resultados para a temporada ${season}.`
                "
                @retry="reloadConstructors()"
              >
                <ConstructorStandingsTable
                  :standings="constructorStandings ?? []"
                  class="transition-opacity"
                  :class="{ 'opacity-50': isConstructorsPlaceholder }"
                />
              </AsyncState>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </template>
    </Card>
  </div>
</template>
