<script setup lang="ts">
import Column from 'primevue/column'
import DataTable from '@/volt/DataTable.vue'
import type { SeasonStats } from '@/utils/driverStats'

defineProps<{ seasons: SeasonStats[] }>()
</script>

<template>
  <DataTable
    :value="seasons"
    data-key="season"
    sort-field="season"
    :sort-order="-1"
    removable-sort
    size="small"
    scrollable
  >
    <Column field="season" header="Temporada" sortable frozen />
    <Column field="teams" header="Equipe" />
    <Column field="races" header="Corridas" sortable />
    <Column field="wins" header="Vitórias" sortable />
    <Column field="podiums" header="Pódios" sortable />
    <Column field="poles" header="Poles" sortable />
    <Column field="points" header="Pontos" sortable>
      <template #body="{ data }">{{ data.points.toLocaleString('pt-BR') }}</template>
    </Column>
    <Column field="bestFinish" header="Melhor resultado" sortable>
      <template #body="{ data }">{{ data.bestFinish ? `${data.bestFinish}º` : '—' }}</template>
    </Column>
  </DataTable>
</template>
