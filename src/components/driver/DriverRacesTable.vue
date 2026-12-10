<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import Column from 'primevue/column'
import { FilterMatchMode } from '@primevue/core/api'
import DataTable from '@/volt/DataTable.vue'
import InputText from '@/volt/InputText.vue'
import type { DriverRaceResult } from '@/api/jolpica'
import PositionBadge from '@/components/standings/PositionBadge.vue'
import { formatResultTime } from '@/utils/result'

const props = defineProps<{ races: DriverRaceResult[] }>()

const rows = computed(() =>
  props.races.map(({ season, round, raceName, result }) => ({
    id: `${season}-${round}`,
    season: Number(season),
    round: Number(round),
    raceName,
    team: result.Constructor.name,
    grid: Number(result.grid) || null,
    finishText: result.positionText,
    finishOrder: Number(result.positionText) || 999,
    points: Number(result.points),
    status: formatResultTime(result, Number(result.laps)),
  })),
)

const filters = ref({
  global: { value: null as string | null, matchMode: FilterMatchMode.CONTAINS },
})
</script>

<template>
  <DataTable
    v-model:filters="filters"
    :value="rows"
    data-key="id"
    :global-filter-fields="['raceName', 'team', 'season', 'status']"
    sort-field="season"
    :sort-order="-1"
    removable-sort
    paginator
    :rows="20"
    size="small"
    scrollable
  >
    <template #header>
      <InputText
        v-model="filters.global.value"
        placeholder="Filtrar por GP, equipe, ano ou status…"
        aria-label="Filtrar corridas"
        class="w-full sm:w-80"
      />
    </template>

    <template #empty>Nenhuma corrida encontrada.</template>

    <Column field="season" header="Ano" sortable />
    <Column field="raceName" header="Grande Prêmio" sortable>
      <template #body="{ data }">
        <RouterLink
          :to="{ name: 'race', params: { season: data.season, round: data.round } }"
          class="hover:text-primary hover:underline"
        >
          {{ data.raceName }}
        </RouterLink>
      </template>
    </Column>
    <Column field="team" header="Equipe" sortable />
    <Column field="grid" header="Largada" sortable>
      <template #body="{ data }">{{ data.grid ?? 'Box' }}</template>
    </Column>
    <Column field="finishOrder" header="Chegada" sortable>
      <template #body="{ data }"><PositionBadge :position="data.finishText" /></template>
    </Column>
    <Column field="points" header="Pontos" sortable />
    <Column field="status" header="Status" />
  </DataTable>
</template>
