<script setup lang="ts">
import { computed, ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import Card from '@/volt/Card.vue'
import Tab from '@/volt/Tab.vue'
import TabList from '@/volt/TabList.vue'
import TabPanel from '@/volt/TabPanel.vue'
import TabPanels from '@/volt/TabPanels.vue'
import Tabs from '@/volt/Tabs.vue'
import AsyncState from '@/components/common/AsyncState.vue'
import FastestLapsTable from '@/components/race/FastestLapsTable.vue'
import QualifyingTable from '@/components/race/QualifyingTable.vue'
import RacePodium from '@/components/race/RacePodium.vue'
import RaceResultsTable from '@/components/race/RaceResultsTable.vue'
import { qualifyingQuery, raceResultsQuery } from '@/queries/f1'

const props = defineProps<{
  season: number
  round: number
}>()

const {
  data: results,
  error: resultsError,
  isPending: isLoadingResults,
  refetch: reloadResults,
} = useQuery(() => raceResultsQuery(props.season, props.round))

const {
  data: qualifying,
  error: qualifyingError,
  isPending: isLoadingQualifying,
  refetch: reloadQualifying,
} = useQuery(() => qualifyingQuery(props.season, props.round))

const activeTab = ref<'results' | 'qualifying' | 'fastest'>('results')

const hasFastestLaps = computed(() => results.value?.some((r) => r.FastestLap) ?? false)
const gridByDriver = computed(
  () => new Map(results.value?.map((r) => [r.Driver.driverId, r.grid]) ?? []),
)
</script>

<template>
  <div class="flex flex-col gap-6">
    <RacePodium v-if="results?.length" :results="results" />

    <Card>
      <template #content>
        <Tabs v-model:value="activeTab" scrollable>
          <TabList>
            <Tab value="results">Resultado</Tab>
            <Tab value="qualifying">Classificação e grid</Tab>
            <Tab value="fastest">Voltas mais rápidas</Tab>
          </TabList>

          <TabPanels>
            <TabPanel value="results">
              <AsyncState
                :is-loading="isLoadingResults"
                :error="resultsError"
                :is-empty="!results?.length"
                empty-message="Esta corrida ainda não aconteceu."
                @retry="reloadResults()"
              >
                <RaceResultsTable :results="results ?? []" />
              </AsyncState>
            </TabPanel>

            <TabPanel value="qualifying">
              <AsyncState
                :is-loading="isLoadingQualifying"
                :error="qualifyingError"
                :is-empty="!qualifying?.length"
                :empty-message="
                  season < 1994
                    ? 'Os dados de classificação só estão disponíveis a partir de 1994.'
                    : 'A classificação ainda não aconteceu.'
                "
                @retry="reloadQualifying()"
              >
                <QualifyingTable :results="qualifying ?? []" :grid-by-driver="gridByDriver" />
              </AsyncState>
            </TabPanel>

            <TabPanel value="fastest">
              <AsyncState
                :is-loading="isLoadingResults"
                :error="resultsError"
                :is-empty="!hasFastestLaps"
                :empty-message="
                  results?.length
                    ? 'Os tempos de volta só estão disponíveis a partir de 2004.'
                    : 'Esta corrida ainda não aconteceu.'
                "
                @retry="reloadResults()"
              >
                <FastestLapsTable :results="results ?? []" />
              </AsyncState>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </template>
    </Card>
  </div>
</template>
